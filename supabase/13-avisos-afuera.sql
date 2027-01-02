-- Convivio · decimotercera parte: avisos por correo y por Telegram
-- Se puede correr más de una vez sin problema.
--   · Cada persona elige si recibe sus avisos afuera del Convivio. Empieza todo apagado.
--   · Correo: al mismo con el que entra. Varios avisos se juntan en uno: como mucho, uno cada 3 horas,
--     y solo con lo que sigue sin leer después de 10 minutos.
--   · Telegram: a través del bot del Laboratorio. Lo que sigue sin leer después de 1 minuto.
--   · Siempre con el enlace para volver al Convivio. No se manda el contenido de los comentarios.
--   · Las claves (Resend y el bot) se guardan cifradas en Vault, con avisos_guardar_claves. Nunca en esta página ni en el repositorio.

create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

-- ---------------------------------------------------------------------
-- 1. Lo que elige cada persona (sin acceso directo: solo por las funciones de abajo)
-- ---------------------------------------------------------------------
create table if not exists public.avisos_afuera (
  usuario_id      uuid primary key references public.perfiles(id) on delete cascade,
  correo_desde    timestamptz,           -- null: apagado
  correo_ultimo   timestamptz,
  correo_saludo   timestamptz,
  tg_chat         bigint,                -- null: sin conectar
  tg_desde        timestamptz,
  tg_codigo       text unique,
  tg_codigo_vence timestamptz
);
create table if not exists public.avisos_envios (
  id         bigint generated always as identity primary key,
  pedido     bigint,                     -- el número que da pg_net
  usuario_id uuid references public.perfiles(id) on delete cascade,
  canal      text not null check (canal in ('correo','telegram')),
  avisos     uuid[] not null default '{}',
  estado     text not null default 'mandado' check (estado in ('mandado','llego','fallo','sin dato')),
  detalle    text,
  creado_en  timestamptz not null default now()
);
create index if not exists avisos_envios_estado on public.avisos_envios (estado, creado_en);
create table if not exists public.avisos_bot (
  uno boolean primary key default true check (uno),
  nombre text, desde bigint, pedido bigint, pedido_en timestamptz
);
insert into public.avisos_bot (uno) values (true) on conflict do nothing;
alter table public.avisos_afuera enable row level security;
alter table public.avisos_envios enable row level security;
alter table public.avisos_bot    enable row level security;
revoke all on public.avisos_afuera, public.avisos_envios, public.avisos_bot from public, anon, authenticated;

alter table public.avisos add column if not exists correo_en   timestamptz;
alter table public.avisos add column if not exists telegram_en timestamptz;

-- ---------------------------------------------------------------------
-- 2. Piezas internas
-- ---------------------------------------------------------------------
create or replace function public.avisos_clave(p text) returns text
language sql stable security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = p limit 1;
$$;

-- El enlace de un aviso, completo y siempre dentro del Convivio.
create or replace function public.avisos_enlace(p text) returns text
language sql immutable as $$
  select 'https://laboratoriodelpoeta.com/convivio' || case
    when p is null or p = '' or p !~ '^/[A-Za-z0-9]' then '/avisos'
    when p ~ '^/convivio(/|$)' then substr(p, 10)
    else p end;
$$;

create or replace function public.avisos_html(p text) returns text
language sql immutable as $$
  select replace(replace(replace(replace(coalesce(p, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;');
$$;

create or replace function public.avisos_mandar_correo(p_usuario uuid, p_asunto text, p_cuerpo text, p_avisos uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare a text; r bigint;
begin
  select email into a from auth.users where id = p_usuario;
  if a is null then return; end if;
  r := net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || public.avisos_clave('convivio_resend')),
    body := jsonb_build_object(
      'from', 'Convivio <convivio@laboratoriodelpoeta.com>', 'to', jsonb_build_array(a),
      'subject', left(regexp_replace(p_asunto, '\s+', ' ', 'g'), 150),
      'html', '<div style="font-family:Outfit,Arial,sans-serif;font-size:16px;line-height:1.5;color:#1d1d1f;max-width:520px;margin:0 auto;padding:16px">' || p_cuerpo
        || '<p style="font-size:13px;color:#6e6e73;border-top:1px solid #e5e5ea;padding-top:12px;margin-top:28px">Recibís este correo porque lo elegiste en el Convivio. Para dejar de recibirlo, apagalo en <a href="https://laboratoriodelpoeta.com/convivio/perfil" style="color:#6e6e73">tu perfil</a>.</p></div>'),
    timeout_milliseconds := 8000);
  insert into public.avisos_envios (pedido, usuario_id, canal, avisos) values (r, p_usuario, 'correo', p_avisos);
end $$;

create or replace function public.avisos_mandar_telegram(p_usuario uuid, p_chat bigint, p_texto text, p_enlace text, p_avisos uuid[]) returns void
language plpgsql security definer set search_path = '' as $$
declare r bigint;
begin
  r := net.http_post(
    url := 'https://api.telegram.org/bot' || public.avisos_clave('convivio_telegram') || '/sendMessage',
    body := jsonb_build_object('chat_id', p_chat, 'text', left(p_texto, 3500),
      'reply_markup', jsonb_build_object('inline_keyboard', jsonb_build_array(jsonb_build_array(
        jsonb_build_object('text', 'Abrir en el Convivio', 'url', p_enlace))))),
    timeout_milliseconds := 8000);
  insert into public.avisos_envios (pedido, usuario_id, canal, avisos) values (r, p_usuario, 'telegram', p_avisos);
end $$;

-- Conectar Telegram: la persona abre el bot con un código de un solo uso y toca «Iniciar».
-- Mientras haya códigos vigentes se le pregunta al bot qué mensajes llegaron; si no, no se pregunta nada.
create or replace function public.avisos_bot_leer() returns void
language plpgsql security definer set search_path = '' as $$
declare b public.avisos_bot; c text; est int; u jsonb; cod text; quien uuid; chat bigint; n bigint;
begin
  select * into b from public.avisos_bot where uno for update;
  if b.pedido is not null then
    select content, status_code into c, est from net._http_response where id = b.pedido;
    if found then
      if est = 200 then
        for u in select value from jsonb_array_elements(coalesce(c::jsonb -> 'result', '[]'::jsonb)) loop
          n := greatest(coalesce(n, 0), (u ->> 'update_id')::bigint);
          cod := substring(u #>> '{message,text}' from '^/start ([0-9a-f]{32})$');
          if cod is not null and u #>> '{message,chat,type}' = 'private' then
            chat := (u #>> '{message,chat,id}')::bigint;
            update public.avisos_afuera set tg_chat = chat, tg_desde = now(), tg_codigo = null, tg_codigo_vence = null
              where tg_codigo = cod and tg_codigo_vence > now() returning usuario_id into quien;
            if quien is not null then
              perform public.avisos_mandar_telegram(quien, chat, 'Listo. Por acá te van a llegar los avisos del Convivio.', 'https://laboratoriodelpoeta.com/convivio/', '{}');
            end if;
            quien := null;
          end if;
        end loop;
      end if;
      update public.avisos_bot set pedido = null, desde = coalesce(n + 1, desde) where uno;
      b.pedido := null; b.desde := coalesce(n + 1, b.desde);
    elsif b.pedido_en < now() - interval '30 seconds' then
      b.pedido := null;
    end if;
  end if;
  if b.pedido is null and public.avisos_clave('convivio_telegram') is not null
     and exists (select 1 from public.avisos_afuera where tg_codigo is not null and tg_codigo_vence > now()) then
    update public.avisos_bot set pedido_en = now(), pedido = net.http_get(
      url := 'https://api.telegram.org/bot' || public.avisos_clave('convivio_telegram') || '/getUpdates',
      params := case when b.desde is null then '{}'::jsonb else jsonb_build_object('offset', b.desde::text) end,
      timeout_milliseconds := 8000) where uno;
  elsif b.pedido is null then
    update public.avisos_bot set pedido = null where uno;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. El envío: corre solo, una vez por minuto
-- ---------------------------------------------------------------------
create or replace function public.avisos_enviar() returns void
language plpgsql security definer set search_path = '' as $$
declare e record; r record; x record; ids uuid[]; n int; lista text; primero text; asunto text; quedan int;
begin
  if not pg_try_advisory_xact_lock(7313131) then return; end if;

  -- Qué pasó con lo mandado. Lo que falló se vuelve a intentar, hasta tres veces.
  for e in select v.*, h.status_code, h.content, h.error_msg from public.avisos_envios v join net._http_response h on h.id = v.pedido
           where v.estado = 'mandado' and v.creado_en > now() - interval '5 hours' loop
    if e.status_code between 200 and 299 then
      update public.avisos_envios set estado = 'llego' where id = e.id;
    else
      update public.avisos_envios set estado = 'fallo', detalle = left(coalesce(e.status_code::text || ' ', '') || coalesce(e.content, e.error_msg, ''), 300) where id = e.id;
      if e.canal = 'telegram' and e.status_code = 403 then -- la persona frenó el bot: se desconecta
        update public.avisos_afuera set tg_chat = null, tg_desde = null where usuario_id = e.usuario_id;
      elsif e.canal = 'telegram' then
        update public.avisos a set telegram_en = null where a.id = any(e.avisos)
          and (select count(*) from public.avisos_envios f where f.canal = 'telegram' and f.estado = 'fallo' and a.id = any(f.avisos)) < 3;
      else
        update public.avisos a set correo_en = null where a.id = any(e.avisos)
          and (select count(*) from public.avisos_envios f where f.canal = 'correo' and f.estado = 'fallo' and a.id = any(f.avisos)) < 3;
      end if;
    end if;
  end loop;
  update public.avisos_envios set estado = 'sin dato' where estado = 'mandado' and creado_en < now() - interval '5 hours';

  perform public.avisos_bot_leer();

  -- Telegram
  if public.avisos_clave('convivio_telegram') is not null then
    for r in select p.usuario_id, p.tg_chat, p.tg_desde from public.avisos_afuera p where p.tg_chat is not null loop
      ids := '{}'; n := 0; lista := ''; primero := null;
      for x in select a.id, a.texto, a.enlace from public.avisos a
               where a.usuario_id = r.usuario_id and not a.leido and a.telegram_en is null
                 and a.creado_en > r.tg_desde and a.creado_en < now() - interval '1 minute' order by a.creado_en limit 20 loop
        ids := ids || x.id; n := n + 1; if n = 1 then primero := x.enlace; end if;
        lista := lista || case when n > 1 then E'\n\n' else '' end || left(x.texto, 160);
      end loop;
      if n = 1 then
        perform public.avisos_mandar_telegram(r.usuario_id, r.tg_chat, lista, public.avisos_enlace(primero), ids);
      elsif n > 1 then
        perform public.avisos_mandar_telegram(r.usuario_id, r.tg_chat, lista, public.avisos_enlace(null), ids);
      end if;
      update public.avisos set telegram_en = now() where id = any(ids);
    end loop;
  end if;

  -- Correo: hasta 60 por día, para que siempre queden para los códigos de entrada (el plan gratuito da 100).
  if public.avisos_clave('convivio_resend') is not null then
    select 60 - count(*) into quedan from public.avisos_envios where canal = 'correo' and creado_en > now() - interval '1 day';
    for r in select p.usuario_id, p.correo_desde from public.avisos_afuera p
             where p.correo_desde is not null and (p.correo_ultimo is null or p.correo_ultimo < now() - interval '3 hours')
             order by p.correo_ultimo nulls first loop
      exit when quedan <= 0;
      ids := '{}'; n := 0; lista := ''; asunto := null;
      for x in select a.id, a.texto, a.enlace from public.avisos a
               where a.usuario_id = r.usuario_id and not a.leido and a.correo_en is null
                 and a.creado_en > r.correo_desde and a.creado_en < now() - interval '10 minutes' order by a.creado_en limit 20 loop
        ids := ids || x.id; n := n + 1; if n = 1 then asunto := x.texto; end if;
        lista := lista || '<p style="margin:0 0 14px">' || public.avisos_html(x.texto) || '<br><a href="' || public.avisos_html(public.avisos_enlace(x.enlace)) || '" style="color:#1d1d1f">Ver en el Convivio</a></p>';
      end loop;
      continue when n = 0;
      if n > 1 then asunto := 'Tenés ' || n || ' avisos en el Convivio'; end if;
      perform public.avisos_mandar_correo(r.usuario_id, asunto, lista
        || '<p style="margin-top:22px"><a href="https://laboratoriodelpoeta.com/convivio/" style="background:#f6da4a;color:#1d1d1f;text-decoration:none;border-radius:10px;padding:11px 18px;display:inline-block">Volver al Convivio</a></p>', ids);
      update public.avisos set correo_en = now() where id = any(ids);
      update public.avisos_afuera set correo_ultimo = now() where usuario_id = r.usuario_id;
      quedan := quedan - 1;
    end loop;
  end if;

  delete from public.avisos_envios where creado_en < now() - interval '30 days';
end $$;

-- ---------------------------------------------------------------------
-- 4. Lo que usa la aplicación: cada uno, lo suyo
-- ---------------------------------------------------------------------
create or replace function public.avisos_afuera_ver() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare p public.avisos_afuera;
begin
  if auth.uid() is null then raise exception 'Hay que entrar primero'; end if;
  perform 1 from public.avisos_afuera where usuario_id = auth.uid() and tg_codigo is not null and tg_codigo_vence > now();
  if found then perform public.avisos_bot_leer(); end if;
  select * into p from public.avisos_afuera where usuario_id = auth.uid();
  return jsonb_build_object(
    'hay_correo', public.avisos_clave('convivio_resend') is not null,
    'hay_telegram', public.avisos_clave('convivio_telegram') is not null and (select nombre from public.avisos_bot) is not null,
    'email', (select email from auth.users where id = auth.uid()),
    'correo', p.correo_desde is not null, 'telegram', p.tg_chat is not null);
end $$;

create or replace function public.avisos_afuera_correo(p_si boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); s timestamptz;
begin
  if yo is null then raise exception 'Hay que entrar primero'; end if;
  insert into public.avisos_afuera (usuario_id) values (yo) on conflict do nothing;
  if not coalesce(p_si, false) then update public.avisos_afuera set correo_desde = null where usuario_id = yo; return; end if;
  if public.avisos_clave('convivio_resend') is null then raise exception 'El correo todavía no está preparado'; end if;
  select correo_saludo into s from public.avisos_afuera where usuario_id = yo for update;
  update public.avisos_afuera set correo_desde = coalesce(correo_desde, now()) where usuario_id = yo;
  if s is null or s < now() - interval '1 day' then
    update public.avisos_afuera set correo_saludo = now() where usuario_id = yo;
    perform public.avisos_mandar_correo(yo, 'Listo: los avisos del Convivio te llegan por acá',
      '<p>Cuando alguien comente tus poemas o te responda, y no lo hayas visto en el Convivio, te va a llegar un correo como este. Si hay varios avisos, van juntos.</p><p style="margin-top:22px"><a href="https://laboratoriodelpoeta.com/convivio/" style="background:#f6da4a;color:#1d1d1f;text-decoration:none;border-radius:10px;padding:11px 18px;display:inline-block">Volver al Convivio</a></p>', '{}');
  end if;
end $$;

-- Devuelve el enlace para abrir el bot. Sirve una vez y vence a los 15 minutos.
create or replace function public.avisos_afuera_telegram() returns text
language plpgsql security definer set search_path = '' as $$
declare yo uuid := auth.uid(); b text; c text := replace(gen_random_uuid()::text, '-', '');
begin
  if yo is null then raise exception 'Hay que entrar primero'; end if;
  select nombre into b from public.avisos_bot;
  if b is null or public.avisos_clave('convivio_telegram') is null then raise exception 'Telegram todavía no está preparado'; end if;
  insert into public.avisos_afuera (usuario_id, tg_codigo, tg_codigo_vence) values (yo, c, now() + interval '15 minutes')
  on conflict (usuario_id) do update set tg_codigo = excluded.tg_codigo, tg_codigo_vence = excluded.tg_codigo_vence;
  return 'https://t.me/' || b || '?start=' || c;
end $$;

create or replace function public.avisos_afuera_sin_telegram() returns void
language sql security definer set search_path = '' as $$
  update public.avisos_afuera set tg_chat = null, tg_desde = null, tg_codigo = null, tg_codigo_vence = null where usuario_id = auth.uid();
$$;

-- Guarda las claves cifradas. Solo se puede usar desde el SQL Editor.
create or replace function public.avisos_guardar_claves(p_resend text, p_telegram text, p_bot text) returns text
language plpgsql security definer set search_path = '' as $$
declare k record; i uuid; b text := regexp_replace(trim(coalesce(p_bot, '')), '^(https?://)?(t\.me/)?@?', '');
begin
  if coalesce(trim(p_resend), '') <> '' and trim(p_resend) !~ '^re_[A-Za-z0-9_]+$' then raise exception 'La clave de Resend empieza con re_. Revisá que la hayas pegado entera, entre las comillas.'; end if;
  if coalesce(trim(p_telegram), '') <> '' and trim(p_telegram) !~ '^[0-9]+:[A-Za-z0-9_-]{30,}$' then raise exception 'La clave del bot tiene números, dos puntos y letras. Revisá que la hayas pegado entera, entre las comillas.'; end if;
  for k in select * from (values ('convivio_resend', trim(p_resend)), ('convivio_telegram', trim(p_telegram))) v(nom, val) loop
    continue when coalesce(k.val, '') = '';
    i := null; select id into i from vault.secrets where name = k.nom;
    if i is null then perform vault.create_secret(k.val, k.nom); else perform vault.update_secret(i, k.val); end if;
  end loop;
  if b <> '' then
    if b !~ '^[A-Za-z0-9_]{5,32}$' then raise exception 'El nombre del bot no parece correcto: %', b; end if;
    update public.avisos_bot set nombre = b where uno;
  end if;
  return 'Convivio: claves guardadas. Correo: ' || case when public.avisos_clave('convivio_resend') is null then 'falta' else 'sí' end
    || '. Telegram: ' || case when public.avisos_clave('convivio_telegram') is null or (select nombre from public.avisos_bot) is null then 'falta' else 'sí' end;
end $$;

revoke all on function public.avisos_clave(text), public.avisos_mandar_correo(uuid, text, text, uuid[]),
  public.avisos_mandar_telegram(uuid, bigint, text, text, uuid[]), public.avisos_bot_leer(), public.avisos_enviar(),
  public.avisos_guardar_claves(text, text, text), public.avisos_enlace(text), public.avisos_html(text) from public, anon, authenticated;
revoke all on function public.avisos_afuera_ver(), public.avisos_afuera_correo(boolean), public.avisos_afuera_telegram(), public.avisos_afuera_sin_telegram() from public, anon;
grant execute on function public.avisos_afuera_ver(), public.avisos_afuera_correo(boolean), public.avisos_afuera_telegram(), public.avisos_afuera_sin_telegram() to authenticated;

select cron.schedule('convivio-avisos', '* * * * *', 'select public.avisos_enviar()');
select cron.schedule('convivio-avisos-limpieza', '17 6 * * *', $$delete from cron.job_run_details where end_time < now() - interval '3 days'$$);

select 'Convivio: decimotercera parte lista' as resultado;
