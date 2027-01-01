-- =====================================================================
-- El Convivio — séptima parte: abrir al mundo
--   · Grupos cerrados o abiertos a pedidos; pedidos de ingreso.
--   · Convites abiertos al Convivio: se suma gente de afuera, solo a ese convite.
--   · Intereses en el perfil y etiquetas en el grupo, para sugerir por afinidad.
--   · Reciprocidad: antes de un poema nuevo, leer a los compañeros.
-- Se corre una sola vez, entera. Se puede volver a correr sin daño.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Columnas nuevas
-- ---------------------------------------------------------------------
alter table public.grupos   add column if not exists abierto      boolean not null default false;
alter table public.grupos   add column if not exists etiquetas    text[]  not null default '{}';
alter table public.grupos   add column if not exists reciprocidad int     not null default 2;
alter table public.grupos   drop constraint if exists grupos_reciprocidad_check;
alter table public.grupos   add constraint grupos_reciprocidad_check check (reciprocidad between 0 and 5);
alter table public.convites add column if not exists abierto      boolean not null default false;
alter table public.perfiles add column if not exists intereses    text[]  not null default '{}';

-- Quien coordina cambia estas columnas; el autor del convite, la suya.
revoke update on public.grupos from authenticated;
grant update (nombre, descripcion, abierto, etiquetas, reciprocidad) on public.grupos to authenticated;
revoke update on public.convites from authenticated;
grant update (estado, horario_elegido, abierto) on public.convites to authenticated;

-- ---------------------------------------------------------------------
-- 2. Pedidos de ingreso
-- ---------------------------------------------------------------------
create table if not exists public.pedidos_ingreso (
  grupo_id     uuid not null references public.grupos(id)   on delete cascade,
  usuario_id   uuid not null references public.perfiles(id) on delete cascade,
  mensaje      text check (char_length(mensaje) <= 300),
  estado       text not null default 'pendiente' check (estado in ('pendiente','aceptado','rechazado')),
  creado_en    timestamptz not null default now(),
  resuelto_en  timestamptz,
  primary key (grupo_id, usuario_id)
);
alter table public.pedidos_ingreso enable row level security;
drop policy if exists pedidos_ver on public.pedidos_ingreso;
create policy pedidos_ver on public.pedidos_ingreso for select to authenticated
  using (usuario_id = auth.uid() or es_coordinador(grupo_id));
drop policy if exists pedidos_retirar on public.pedidos_ingreso;
create policy pedidos_retirar on public.pedidos_ingreso for delete to authenticated
  using (usuario_id = auth.uid() and estado = 'pendiente');
-- Se ven y se retiran con las reglas de arriba; se crean y se resuelven solo con las funciones de abajo.
grant select, delete on public.pedidos_ingreso to authenticated;
revoke insert, update on public.pedidos_ingreso from authenticated;

create or replace function public.pedir_ingreso(p_grupo uuid, p_mensaje text default null)
returns void language plpgsql security definer set search_path = public as $$
declare n text; g grupos%rowtype;
begin
  if auth.uid() is null then raise exception 'Hay que entrar primero'; end if;
  select * into g from grupos where id = p_grupo;
  if not found or not g.abierto then raise exception 'Este grupo no recibe pedidos por ahora'; end if;
  if es_miembro(p_grupo) then raise exception 'Ya sos parte de este grupo'; end if;
  insert into pedidos_ingreso (grupo_id, usuario_id, mensaje) values (p_grupo, auth.uid(), nullif(trim(p_mensaje), ''))
  on conflict (grupo_id, usuario_id) do update
    set mensaje = excluded.mensaje, estado = 'pendiente', creado_en = now(), resuelto_en = null
    where pedidos_ingreso.estado <> 'aceptado';
  select nombre into n from perfiles where id = auth.uid();
  insert into avisos (usuario_id, tipo, texto, enlace)
    select m.usuario_id, 'pedido', coalesce(nullif(n, ''), 'Alguien') || ' pide sumarse a «' || g.nombre || '»', '/g/' || p_grupo || '/personas'
    from miembros m where m.grupo_id = p_grupo and m.rol in ('coordinador','mentor');
end $$;

create or replace function public.resolver_pedido(p_grupo uuid, p_usuario uuid, p_aceptar boolean)
returns void language plpgsql security definer set search_path = public as $$
declare g text;
begin
  if not es_coordinador(p_grupo) then raise exception 'Solo quien coordina puede responder pedidos'; end if;
  update pedidos_ingreso set estado = case when p_aceptar then 'aceptado' else 'rechazado' end, resuelto_en = now()
    where grupo_id = p_grupo and usuario_id = p_usuario and estado = 'pendiente';
  if not found then raise exception 'Ese pedido ya no está pendiente'; end if;
  select nombre into g from grupos where id = p_grupo;
  if p_aceptar then
    insert into miembros (grupo_id, usuario_id) values (p_grupo, p_usuario) on conflict do nothing;
    insert into avisos (usuario_id, tipo, texto, enlace) values (p_usuario, 'pedido', 'Ya sos parte de «' || g || '»', '/g/' || p_grupo);
  else
    insert into avisos (usuario_id, tipo, texto, enlace) values (p_usuario, 'pedido', 'Tu pedido para «' || g || '» no fue aceptado por ahora', null);
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 3. Lo que se ve desde afuera: solo la puerta, nunca los poemas
-- ---------------------------------------------------------------------
create or replace function public.grupos_abiertos()
returns table (id uuid, nombre text, descripcion text, etiquetas text[], coordina text, cuantos int, mi_pedido text)
language sql stable security definer set search_path = public as $$
  select g.id, g.nombre, g.descripcion, g.etiquetas,
         (select string_agg(nullif(p.nombre, ''), ', ') from miembros m join perfiles p on p.id = m.usuario_id
           where m.grupo_id = g.id and m.rol in ('coordinador','mentor')),
         (select count(*)::int from miembros m where m.grupo_id = g.id),
         (select pi.estado from pedidos_ingreso pi where pi.grupo_id = g.id and pi.usuario_id = auth.uid())
  from grupos g
  where g.abierto and auth.uid() is not null and not es_miembro(g.id)
  order by g.creado_en desc;
$$;

create or replace function public.convites_abiertos()
returns table (id uuid, grupo_id uuid, grupo text, etiquetas text[], proposito text, descripcion text, modalidad text,
               frecuencia text, horarios text[], cupo int, propone text, sumados int, mis_horarios text[], horario_elegido text)
language sql stable security definer set search_path = public as $$
  select c.id, c.grupo_id, g.nombre, g.etiquetas, c.proposito, c.descripcion, c.modalidad, c.frecuencia, c.horarios, c.cupo,
         (select nullif(p.nombre, '') from perfiles p where p.id = c.autor),
         (select count(*)::int from convite_respuestas r where r.convite_id = c.id),
         (select r.horarios from convite_respuestas r where r.convite_id = c.id and r.usuario_id = auth.uid()),
         c.horario_elegido
  from convites c join grupos g on g.id = c.grupo_id
  where c.abierto and c.estado <> 'cerrado' and auth.uid() is not null and not es_miembro(c.grupo_id)
  order by c.creado_en desc;
$$;

revoke all on function public.grupos_abiertos(), public.convites_abiertos(), public.pedir_ingreso(uuid, text),
  public.resolver_pedido(uuid, uuid, boolean) from public, anon;
grant execute on function public.grupos_abiertos(), public.convites_abiertos(), public.pedir_ingreso(uuid, text),
  public.resolver_pedido(uuid, uuid, boolean) to authenticated;

-- Sumarse a un convite: los miembros, como siempre; los de afuera, solo si es abierto.
create or replace function public.convite_abierto(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from convites where id = c and abierto and estado = 'abierto');
$$;
drop policy if exists respuestas_crear on public.convite_respuestas;
create policy respuestas_crear on public.convite_respuestas for insert to authenticated
  with check (usuario_id = auth.uid() and (
    es_miembro(grupo_de_convite(convite_id))
    or convite_abierto(convite_id)));
drop policy if exists respuestas_editar on public.convite_respuestas;
create policy respuestas_editar on public.convite_respuestas for update to authenticated
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid() and (
    es_miembro(grupo_de_convite(convite_id))
    or convite_abierto(convite_id)));
drop policy if exists respuestas_ver_propia on public.convite_respuestas;
create policy respuestas_ver_propia on public.convite_respuestas for select to authenticated
  using (usuario_id = auth.uid());

-- Los nombres: el grupo ve quién de afuera se sumó a su convite; quien pidió ingreso es visible para quien coordina.
create or replace function public.se_conocen(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from convite_respuestas r join convites c on c.id = r.convite_id
                 where (r.usuario_id = u and es_miembro(c.grupo_id))
                    or (r.usuario_id = auth.uid() and c.autor = u))
      or exists (select 1 from pedidos_ingreso pi where pi.usuario_id = u and es_coordinador(pi.grupo_id));
$$;
drop policy if exists perfiles_ver on public.perfiles;
create policy perfiles_ver on public.perfiles for select to authenticated
  using (id = auth.uid() or comparte_grupo(id) or se_conocen(id));

-- ---------------------------------------------------------------------
-- 4. Reciprocidad: antes de un poema propio nuevo, leer a N compañeros
--    (cuenta poemas distintos de otros, comentados desde el último poema propio;
--     el primer poema no espera; quien coordina o es mentor, tampoco;
--     traer el poema de otro autor no cuenta como poema propio).
-- ---------------------------------------------------------------------
create or replace function public.respetar_reciprocidad() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; ult timestamptz; leidos int;
begin
  if new.autor_externo is not null then return new; end if;
  select reciprocidad into n from grupos where id = new.grupo_id;
  if coalesce(n, 0) = 0 then return new; end if;
  if exists (select 1 from miembros where grupo_id = new.grupo_id and usuario_id = new.autor and rol in ('coordinador','mentor')) then return new; end if;
  select max(creado_en) into ult from poemas where grupo_id = new.grupo_id and autor = new.autor and autor_externo is null;
  if ult is null then return new; end if;
  select count(distinct c.poema_id) into leidos
    from comentarios c join poemas p on p.id = c.poema_id
    where p.grupo_id = new.grupo_id and p.autor <> new.autor and c.autor = new.autor
      and c.responde_a is null and c.tipo <> 'marca_herramienta' and c.creado_en > ult;
  if leidos < n then
    raise exception 'Reciprocidad: antes de tu próximo poema, leé % % de tus compañeros (te falta %)',
      n, case when n = 1 then 'poema' else 'poemas' end, n - leidos;
  end if;
  return new;
end $$;
revoke all on function public.respetar_reciprocidad() from public, anon;
drop trigger if exists al_subir_reciprocidad on public.poemas;
create trigger al_subir_reciprocidad before insert on public.poemas
  for each row execute function public.respetar_reciprocidad();

create index if not exists pedidos_grupo_idx on public.pedidos_ingreso (grupo_id, estado);
create index if not exists grupos_abiertos_idx on public.grupos (abierto) where abierto;
create index if not exists convites_abiertos_idx on public.convites (abierto) where abierto;

select 'El Convivio: séptima parte lista' as resultado;
