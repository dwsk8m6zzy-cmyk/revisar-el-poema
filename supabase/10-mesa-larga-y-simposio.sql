-- El Convivio · décima parte: Mesa abierta, Simposio y microproyectos
-- Se puede correr más de una vez sin problema.
--   · Mesa abierta (una vez por mes): una consigna común a todos los grupos; cada uno trae, si quiere,
--     un hallazgo propio (un fragmento de su poema, una lectura, una reescritura) y se elige con un porqué.
--   · Simposio (cada cuatro meses): trabajos breves para leer en un encuentro; se reúnen en Actas.
--   · Microproyectos de investigación: los propone el Laboratorio; se anota quien quiere.
--   Todo es voluntario. Nada sale de un grupo si su autor no lo trae.

-- ---------------------------------------------------------------------
-- 1. Eventos: los crea el Laboratorio (perfiles con es_admin)
-- ---------------------------------------------------------------------
create table if not exists public.eventos (
  id          uuid primary key default gen_random_uuid(),
  tipo        text not null check (tipo in ('mesa','simposio','microproyecto')),
  titulo      text not null check (char_length(titulo) between 1 and 140),
  consigna    text check (char_length(consigna) <= 600),
  descripcion text check (char_length(descripcion) <= 2000),
  cierra      timestamptz,            -- hasta cuándo se traen aportes o se anota la gente
  encuentro   timestamptz,            -- la lectura en vivo, si la hay
  enlace      text check (char_length(enlace) <= 500),
  cupo        int check (cupo is null or cupo between 1 and 200),
  creado_en   timestamptz not null default now()
);
alter table public.eventos enable row level security;
grant select, insert, update, delete on public.eventos to authenticated;
drop policy if exists eventos_ver on public.eventos;
create policy eventos_ver on public.eventos for select to authenticated using (true);
drop policy if exists eventos_crear on public.eventos;
create policy eventos_crear on public.eventos for insert to authenticated with check (es_admin());
drop policy if exists eventos_cambiar on public.eventos;
create policy eventos_cambiar on public.eventos for update to authenticated using (es_admin()) with check (es_admin());
drop policy if exists eventos_borrar on public.eventos;
create policy eventos_borrar on public.eventos for delete to authenticated using (es_admin());

-- ---------------------------------------------------------------------
-- 2. Aportes: cada uno trae solo lo suyo, mientras el evento está abierto
-- ---------------------------------------------------------------------
create table if not exists public.aportes (
  id            uuid primary key default gen_random_uuid(),
  evento_id     uuid not null references public.eventos(id)  on delete cascade,
  autor         uuid not null references public.perfiles(id) on delete cascade,
  autor_nombre  text,
  tipo          text not null check (tipo in ('fragmento','lectura','reescritura','trabajo')),
  titulo        text check (char_length(titulo) <= 140),
  texto         text not null check (char_length(texto) between 1 and 6000),
  porque        text check (char_length(porque) <= 400),
  creado_en     timestamptz not null default now()
);
alter table public.aportes enable row level security;
grant select, insert, delete on public.aportes to authenticated;

create or replace function public.evento_abierto(e uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from eventos where id = e and (cierra is null or cierra > now()));
$$;
-- El nombre del autor viaja con el aporte: así se ve en todos los grupos sin abrir los perfiles.
create or replace function public.nombrar_aporte() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.autor_nombre := (select nombre from perfiles where id = new.autor); return new; end $$;
drop trigger if exists nombrar_aporte on public.aportes;
create trigger nombrar_aporte before insert on public.aportes for each row execute function public.nombrar_aporte();

drop policy if exists aportes_ver on public.aportes;
create policy aportes_ver on public.aportes for select to authenticated using (true);
drop policy if exists aportes_traer on public.aportes;
create policy aportes_traer on public.aportes for insert to authenticated
  with check (autor = auth.uid() and evento_abierto(evento_id)
              and (select count(*) from aportes a where a.evento_id = aportes.evento_id and a.autor = auth.uid()) < 3);
drop policy if exists aportes_retirar on public.aportes;
create policy aportes_retirar on public.aportes for delete to authenticated using (autor = auth.uid() or es_admin());

-- ---------------------------------------------------------------------
-- 3. Elegir con un porqué: un voto por persona y por evento, nunca el propio
-- ---------------------------------------------------------------------
create table if not exists public.elecciones (
  evento_id   uuid not null references public.eventos(id)  on delete cascade,
  usuario_id  uuid not null references public.perfiles(id) on delete cascade,
  aporte_id   uuid not null references public.aportes(id)  on delete cascade,
  porque      text not null check (char_length(porque) between 10 and 300),
  creado_en   timestamptz not null default now(),
  primary key (evento_id, usuario_id)
);
alter table public.elecciones enable row level security;
grant select, insert, delete on public.elecciones to authenticated;
create or replace function public.autor_de_aporte(a uuid) returns uuid
language sql stable security definer set search_path = public as $$ select autor from aportes where id = a; $$;
create or replace function public.evento_de_aporte(a uuid) returns uuid
language sql stable security definer set search_path = public as $$ select evento_id from aportes where id = a; $$;
drop policy if exists elecciones_ver on public.elecciones;
create policy elecciones_ver on public.elecciones for select to authenticated using (true);
drop policy if exists elecciones_elegir on public.elecciones;
create policy elecciones_elegir on public.elecciones for insert to authenticated
  with check (usuario_id = auth.uid() and evento_de_aporte(aporte_id) = evento_id
              and autor_de_aporte(aporte_id) <> auth.uid() and evento_abierto(evento_id));
drop policy if exists elecciones_cambiar on public.elecciones;
create policy elecciones_cambiar on public.elecciones for delete to authenticated using (usuario_id = auth.uid());

-- ---------------------------------------------------------------------
-- 4. Anotarse (Simposio y microproyectos)
-- ---------------------------------------------------------------------
create table if not exists public.anotados (
  evento_id   uuid not null references public.eventos(id)  on delete cascade,
  usuario_id  uuid not null references public.perfiles(id) on delete cascade,
  nombre      text,
  nota        text check (char_length(nota) <= 400),
  creado_en   timestamptz not null default now(),
  primary key (evento_id, usuario_id)
);
alter table public.anotados enable row level security;
grant select, insert, delete on public.anotados to authenticated;
create or replace function public.nombrar_anotado() returns trigger
language plpgsql security definer set search_path = public as $$
begin new.nombre := (select nombre from perfiles where id = new.usuario_id); return new; end $$;
drop trigger if exists nombrar_anotado on public.anotados;
create trigger nombrar_anotado before insert on public.anotados for each row execute function public.nombrar_anotado();
drop policy if exists anotados_ver on public.anotados;
create policy anotados_ver on public.anotados for select to authenticated using (true);
drop policy if exists anotados_anotarse on public.anotados;
create policy anotados_anotarse on public.anotados for insert to authenticated
  with check (usuario_id = auth.uid() and evento_abierto(evento_id));
drop policy if exists anotados_salir on public.anotados;
create policy anotados_salir on public.anotados for delete to authenticated using (usuario_id = auth.uid() or es_admin());

-- ---------------------------------------------------------------------
-- 5. Cuando el Laboratorio abre un evento, le llega un aviso a todos
-- ---------------------------------------------------------------------
create or replace function public.avisar_evento() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into avisos (usuario_id, tipo, texto, enlace)
  select id, 'evento',
         (case new.tipo when 'mesa' then 'Mesa abierta: ' when 'simposio' then 'Simposio: ' else 'Microproyecto: ' end) || new.titulo || '. Si querés, sumate.',
         '/convivio/e/' || new.id
  from perfiles where id <> coalesce(auth.uid(), '00000000-0000-0000-0000-000000000000'::uuid);
  return new;
end $$;
drop trigger if exists avisar_evento on public.eventos;
create trigger avisar_evento after insert on public.eventos for each row execute function public.avisar_evento();
revoke all on function public.avisar_evento() from public, anon;

create index if not exists aportes_evento_idx on public.aportes (evento_id);
create index if not exists eventos_cierra_idx on public.eventos (cierra);
revoke all on function public.evento_abierto(uuid), public.autor_de_aporte(uuid), public.evento_de_aporte(uuid),
  public.nombrar_aporte(), public.nombrar_anotado() from public, anon;
grant execute on function public.evento_abierto(uuid), public.autor_de_aporte(uuid), public.evento_de_aporte(uuid) to authenticated;

select 'El Convivio: décima parte lista' as resultado;
