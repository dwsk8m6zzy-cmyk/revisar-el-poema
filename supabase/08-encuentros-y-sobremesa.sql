-- El Convivio · octava parte: encuentros y Sobremesa
-- Se puede correr más de una vez sin problema.
--   · Convites con lugar, mapa, enlace del evento y fecha; salidas juntos.
--   · El enlace de la videollamada lo ven solo quien propone y quienes se suman.
--   · Zona aproximada y «Me interesan salidas» en el perfil.
--   · Sobremesa: lo que se comparte en el grupo, sin compromiso; se retira sola al mes.

-- ---------------------------------------------------------------------
-- 1. Dónde y cuándo de un convite
-- ---------------------------------------------------------------------
alter table public.convites add column if not exists plataforma text check (plataforma in ('meet','zoom','otra'));
alter table public.convites add column if not exists lugar      text check (char_length(lugar) <= 160);
alter table public.convites add column if not exists mapa       text check (char_length(mapa) <= 500);
alter table public.convites add column if not exists evento_url text check (char_length(evento_url) <= 500);
alter table public.convites add column if not exists fecha      timestamptz;

drop function if exists public.convites_abiertos();
create or replace function public.convites_abiertos()
returns table (id uuid, grupo_id uuid, grupo text, etiquetas text[], proposito text, descripcion text, modalidad text,
               frecuencia text, horarios text[], cupo int, propone text, sumados int, mis_horarios text[], horario_elegido text,
               plataforma text, lugar text, mapa text, evento_url text, fecha timestamptz)
language sql stable security definer set search_path = public as $$
  select c.id, c.grupo_id, g.nombre, g.etiquetas, c.proposito, c.descripcion, c.modalidad, c.frecuencia, c.horarios, c.cupo,
         (select nullif(p.nombre, '') from perfiles p where p.id = c.autor),
         (select count(*)::int from convite_respuestas r where r.convite_id = c.id),
         (select r.horarios from convite_respuestas r where r.convite_id = c.id and r.usuario_id = auth.uid()),
         c.horario_elegido, c.plataforma, c.lugar, c.mapa, c.evento_url, c.fecha
  from convites c join grupos g on g.id = c.grupo_id
  where c.abierto and c.estado <> 'cerrado' and auth.uid() is not null and not es_miembro(c.grupo_id)
  order by c.creado_en desc;
$$;
revoke all on function public.convites_abiertos() from public, anon;
grant execute on function public.convites_abiertos() to authenticated;

-- ---------------------------------------------------------------------
-- 2. El enlace de la videollamada: lo ven solo quien propone y quienes se sumaron
-- ---------------------------------------------------------------------
create table if not exists public.convite_enlaces (
  convite_id  uuid primary key references public.convites(id) on delete cascade,
  enlace      text not null check (char_length(enlace) <= 500)
);
alter table public.convite_enlaces enable row level security;
create or replace function public.autor_de_convite(c uuid) returns uuid
language sql stable security definer set search_path = public as $$ select autor from convites where id = c; $$;
create or replace function public.sumado_a(c uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from convite_respuestas where convite_id = c and usuario_id = auth.uid());
$$;
grant select, insert, update, delete on public.convite_enlaces to authenticated;
drop policy if exists enlaces_ver on public.convite_enlaces;
create policy enlaces_ver on public.convite_enlaces for select to authenticated
  using (autor_de_convite(convite_id) = auth.uid() or sumado_a(convite_id));
drop policy if exists enlaces_poner on public.convite_enlaces;
create policy enlaces_poner on public.convite_enlaces for insert to authenticated
  with check (autor_de_convite(convite_id) = auth.uid());
drop policy if exists enlaces_cambiar on public.convite_enlaces;
create policy enlaces_cambiar on public.convite_enlaces for update to authenticated
  using (autor_de_convite(convite_id) = auth.uid()) with check (autor_de_convite(convite_id) = auth.uid());
drop policy if exists enlaces_borrar on public.convite_enlaces;
create policy enlaces_borrar on public.convite_enlaces for delete to authenticated
  using (autor_de_convite(convite_id) = auth.uid());

-- ---------------------------------------------------------------------
-- 3. Zona aproximada y salidas (perfil)
-- ---------------------------------------------------------------------
alter table public.perfiles add column if not exists zona    text check (char_length(zona) <= 80);
alter table public.perfiles add column if not exists salidas boolean not null default false;

-- ---------------------------------------------------------------------
-- 4. Sobremesa: lo que se comparte en el grupo, sin compromiso; se retira sola al mes
-- ---------------------------------------------------------------------
create table if not exists public.sobremesa (
  id          uuid primary key default gen_random_uuid(),
  grupo_id    uuid not null references public.grupos(id)   on delete cascade,
  autor       uuid not null references public.perfiles(id) on delete cascade,
  tipo        text not null check (tipo in ('noticia','libro','evento','convocatoria','enlace')),
  titulo      text not null check (char_length(titulo) between 1 and 140),
  enlace      text check (char_length(enlace) <= 500),
  nota        text check (char_length(nota) <= 300),
  fecha       date,
  creado_en   timestamptz not null default now(),
  vence       timestamptz not null default now() + interval '30 days'
);
create table if not exists public.sobremesa_interes (
  item_id     uuid not null references public.sobremesa(id) on delete cascade,
  usuario_id  uuid not null references public.perfiles(id)  on delete cascade,
  primary key (item_id, usuario_id)
);
alter table public.sobremesa enable row level security;
alter table public.sobremesa_interes enable row level security;
grant select, insert, delete on public.sobremesa, public.sobremesa_interes to authenticated;
create or replace function public.grupo_de_sobremesa(i uuid) returns uuid
language sql stable security definer set search_path = public as $$ select grupo_id from sobremesa where id = i; $$;
drop policy if exists sobremesa_ver on public.sobremesa;
create policy sobremesa_ver on public.sobremesa for select to authenticated using (es_miembro(grupo_id));
drop policy if exists sobremesa_compartir on public.sobremesa;
create policy sobremesa_compartir on public.sobremesa for insert to authenticated
  with check (autor = auth.uid() and es_miembro(grupo_id));
drop policy if exists sobremesa_retirar on public.sobremesa;
create policy sobremesa_retirar on public.sobremesa for delete to authenticated
  using (autor = auth.uid() or es_coordinador(grupo_id));
drop policy if exists interes_ver on public.sobremesa_interes;
create policy interes_ver on public.sobremesa_interes for select to authenticated using (es_miembro(grupo_de_sobremesa(item_id)));
drop policy if exists interes_marcar on public.sobremesa_interes;
create policy interes_marcar on public.sobremesa_interes for insert to authenticated
  with check (usuario_id = auth.uid() and es_miembro(grupo_de_sobremesa(item_id)));
drop policy if exists interes_quitar on public.sobremesa_interes;
create policy interes_quitar on public.sobremesa_interes for delete to authenticated using (usuario_id = auth.uid());
create index if not exists sobremesa_grupo_idx on public.sobremesa (grupo_id, vence);
revoke all on function public.autor_de_convite(uuid), public.sumado_a(uuid), public.grupo_de_sobremesa(uuid) from public, anon;
grant execute on function public.autor_de_convite(uuid), public.sumado_a(uuid), public.grupo_de_sobremesa(uuid) to authenticated;

select 'El Convivio: octava parte lista' as resultado;
