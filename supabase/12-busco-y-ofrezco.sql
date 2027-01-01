-- Convivio · duodécima parte: Busco y ofrezco, muestra de obra y consultas
-- Se puede correr más de una vez sin problema.
--   · Cada perfil elige qué busca y qué ofrece de una lista breve (además de la línea propia de la novena parte).
--   · Lo que se ofrece es sin costo y lo ve todo el Convivio. Mentoría y talleres no se ofrecen entre miembros:
--     quien busca un mentor o un taller encuentra la mentoría del Laboratorio.
--   · Una muestra de obra: un solo enlace.
--   · Consultar: un pedido breve que llega como aviso; si la otra persona acepta, ve el contacto que eligió mostrar.
--     Como máximo 5 consultas por día y una pendiente por persona.

-- ---------------------------------------------------------------------
-- 1. Perfil: busca, ofrece y obra
-- ---------------------------------------------------------------------
alter table public.perfiles add column if not exists busca text[] not null default '{}';
alter table public.perfiles add column if not exists ofrece text[] not null default '{}';
alter table public.perfiles add column if not exists obra_url text;
alter table public.perfiles drop constraint if exists perfiles_busca_ok;
alter table public.perfiles add constraint perfiles_busca_ok check (busca <@ array['lectores','grupo','mentor','taller','libro','revista','traduccion','voz','companero','ilustracion']::text[]);
alter table public.perfiles drop constraint if exists perfiles_ofrece_ok;
alter table public.perfiles add constraint perfiles_ofrece_ok check (ofrece <@ array['lectores','grupo','libro','revista','traduccion','voz','companero','ilustracion']::text[]);
alter table public.perfiles drop constraint if exists perfiles_obra_ok;
alter table public.perfiles add constraint perfiles_obra_ok check (obra_url is null or (char_length(obra_url) <= 300 and obra_url ~* '^https?://'));

create or replace function public.tema_busco(t text) returns text
language sql immutable as $$
  select case t when 'lectores' then 'lectores para un poema' when 'grupo' then 'un grupo' when 'mentor' then 'un mentor'
    when 'taller' then 'un taller' when 'libro' then 'publicar un libro' when 'revista' then 'una revista donde publicar'
    when 'traduccion' then 'una traducción' when 'voz' then 'leer en voz alta' when 'companero' then 'escribir en compañía'
    when 'ilustracion' then 'ilustración' else t end;
$$;

-- ---------------------------------------------------------------------
-- 2. El contacto: solo lo ve su dueño y quien tenga una consulta aceptada
-- ---------------------------------------------------------------------
create table if not exists public.contactos (
  usuario_id uuid primary key default auth.uid() references public.perfiles(id) on delete cascade,
  texto      text not null check (char_length(texto) between 3 and 200)
);
alter table public.contactos enable row level security;
drop policy if exists contactos_propio on public.contactos;
create policy contactos_propio on public.contactos for all to authenticated
  using (usuario_id = auth.uid()) with check (usuario_id = auth.uid());

-- ---------------------------------------------------------------------
-- 3. Consultas
-- ---------------------------------------------------------------------
create table if not exists public.consultas (
  id            uuid primary key default gen_random_uuid(),
  de            uuid not null references public.perfiles(id) on delete cascade,
  para          uuid not null references public.perfiles(id) on delete cascade,
  de_nombre     text,
  para_nombre   text,
  tema          text not null check (tema in ('lectores','grupo','mentor','taller','libro','revista','traduccion','voz','companero','ilustracion')),
  mensaje       text not null check (char_length(mensaje) between 10 and 300),
  estado        text not null default 'pendiente' check (estado in ('pendiente','aceptada','declinada')),
  creado_en     timestamptz not null default now(),
  respondida_en timestamptz,
  check (de <> para)
);
create index if not exists consultas_de on public.consultas (de, creado_en);
create index if not exists consultas_para on public.consultas (para);
alter table public.consultas enable row level security;
drop policy if exists consultas_ver on public.consultas;
create policy consultas_ver on public.consultas for select to authenticated
  using (de = auth.uid() or para = auth.uid());
-- Sin altas ni cambios directos: solo por las funciones de abajo.

-- Quien tiene una consulta aceptada con vos ya te conoce: ve tu perfil.
create or replace function public.se_conocen(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from convite_respuestas r join convites c on c.id = r.convite_id
                 where (r.usuario_id = u and es_miembro(c.grupo_id))
                    or (r.usuario_id = auth.uid() and c.autor = u))
      or exists (select 1 from pedidos_ingreso pi where pi.usuario_id = u and es_coordinador(pi.grupo_id))
      or exists (select 1 from consultas q where q.estado = 'aceptada'
                 and ((q.de = auth.uid() and q.para = u) or (q.para = auth.uid() and q.de = u)));
$$;

-- Quién ofrece algo, en todo el Convivio (solo lo necesario para presentarse).
create or replace function public.ofrecen() returns table (id uuid, nombre text, foto_url text, frase text, ofrece text[], doy text, obra_url text, es_admin boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.nombre, p.foto_url, p.frase, p.ofrece, p.doy, p.obra_url, coalesce(p.es_admin, false)
  from perfiles p
  where auth.uid() is not null and (cardinality(p.ofrece) > 0 or coalesce(p.es_admin, false));
$$;

create or replace function public.consultar(p_para uuid, p_tema text, p_mensaje text) returns uuid
language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); q uuid; dest perfiles; minombre text;
begin
  if yo is null then raise exception 'Hay que entrar primero'; end if;
  if p_para = yo then raise exception 'No podés consultarte a vos'; end if;
  select * into dest from perfiles where id = p_para;
  if not found then raise exception 'Esa persona no está en el Convivio'; end if;
  if not (comparte_grupo(p_para) or se_conocen(p_para) or p_tema = any(dest.ofrece)
          or (coalesce(dest.es_admin, false) and p_tema in ('mentor','taller'))) then
    raise exception 'Solo podés consultar a alguien de tus grupos o a quien ofrece eso';
  end if;
  if (select count(*) from consultas where de = yo and creado_en > now() - interval '1 day') >= 5 then
    raise exception 'Llegaste a 5 consultas por hoy. Mañana podés seguir';
  end if;
  if exists (select 1 from consultas where de = yo and para = p_para and estado = 'pendiente') then
    raise exception 'Ya tenés una consulta esperando respuesta de esa persona';
  end if;
  select nombre into minombre from perfiles where id = yo;
  insert into consultas (de, para, de_nombre, para_nombre, tema, mensaje)
  values (yo, p_para, minombre, dest.nombre, p_tema, trim(p_mensaje)) returning id into q;
  insert into avisos (usuario_id, tipo, texto, enlace, de)
  values (p_para, 'consulta', coalesce(minombre, 'Alguien') || ' quiere consultarte sobre: ' || tema_busco(p_tema) || '.', '/convivio/consultas', yo);
  return q;
end $$;

create or replace function public.responder_consulta(p_id uuid, p_acepta boolean) returns void
language plpgsql security definer set search_path = public as $$
declare c consultas;
begin
  select * into c from consultas where id = p_id;
  if not found or c.para <> auth.uid() then raise exception 'Esa consulta no es para vos'; end if;
  if c.estado <> 'pendiente' then raise exception 'Esa consulta ya tiene respuesta'; end if;
  update consultas set estado = case when p_acepta then 'aceptada' else 'declinada' end, respondida_en = now() where id = p_id;
  insert into avisos (usuario_id, tipo, texto, enlace, de)
  values (c.de, 'consulta',
          coalesce(c.para_nombre, 'Alguien') || case when p_acepta then ' aceptó tu consulta. Ya podés ver su contacto.' else ' no puede tomar tu consulta por ahora.' end,
          '/convivio/consultas', c.para);
end $$;

-- El contacto de otra persona: solo con una consulta aceptada entre los dos.
create or replace function public.contacto_de(p_usuario uuid) returns text
language sql stable security definer set search_path = public as $$
  select texto from contactos
  where usuario_id = p_usuario
    and (p_usuario = auth.uid()
         or exists (select 1 from consultas q where q.estado = 'aceptada'
                    and ((q.de = auth.uid() and q.para = p_usuario) or (q.para = auth.uid() and q.de = p_usuario))));
$$;

revoke all on function public.ofrecen(), public.consultar(uuid, text, text), public.responder_consulta(uuid, boolean), public.contacto_de(uuid) from public, anon;
grant execute on function public.ofrecen(), public.consultar(uuid, text, text), public.responder_consulta(uuid, boolean), public.contacto_de(uuid) to authenticated;
grant select, insert, update, delete on public.contactos to authenticated;
grant select on public.consultas to authenticated;

select 'Convivio: duodécima parte lista' as resultado;
