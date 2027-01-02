-- Convivio · decimoquinta parte: el mapa de quienes participan
-- Se puede correr más de una vez sin problema.
--   · Cada persona decide si aparece en el mapa (por defecto, no aparece).
--   · Se guarda el país y un punto aproximado, redondeado a un décimo de grado
--     (unos 10 km): la ciudad, nunca una dirección.
--   · El mapa de un grupo muestra a sus miembros que eligieron aparecer.
--     El mapa de todo el Convivio muestra a todos los que eligieron aparecer,
--     y solo lo ve quien tiene cuenta.

-- ---------------------------------------------------------------------
-- 1. Columnas del perfil
-- ---------------------------------------------------------------------
alter table public.perfiles add column if not exists mapa_visible boolean not null default false;
alter table public.perfiles add column if not exists pais text;
alter table public.perfiles add column if not exists mapa_lat numeric(4,1);
alter table public.perfiles add column if not exists mapa_lng numeric(4,1);

alter table public.perfiles drop constraint if exists perfiles_pais_ok;
alter table public.perfiles add constraint perfiles_pais_ok check (pais is null or pais ~ '^[A-Z]{2}$');
alter table public.perfiles drop constraint if exists perfiles_mapa_ok;
alter table public.perfiles add constraint perfiles_mapa_ok check (
  (mapa_lat is null and mapa_lng is null)
  or (mapa_lat between -90 and 90 and mapa_lng between -180 and 180));

-- ---------------------------------------------------------------------
-- 2. El mapa: solo quienes eligieron aparecer, y solo lo necesario
-- ---------------------------------------------------------------------
create or replace function public.mapa(g uuid default null)
returns table (id uuid, nombre text, foto_url text, zona text, pais text, lat numeric, lng numeric)
language sql stable security definer set search_path = public as $$
  select p.id, p.nombre, p.foto_url, p.zona, p.pais, p.mapa_lat, p.mapa_lng
  from perfiles p
  where auth.uid() is not null
    and p.mapa_visible and p.mapa_lat is not null
    and (g is null or (es_miembro(g) and exists (select 1 from miembros m where m.grupo_id = g and m.usuario_id = p.id)))
  order by p.nombre;
$$;

revoke all on function public.mapa(uuid) from public, anon;
grant execute on function public.mapa(uuid) to authenticated;

select 'Convivio: decimoquinta parte lista' as resultado;
