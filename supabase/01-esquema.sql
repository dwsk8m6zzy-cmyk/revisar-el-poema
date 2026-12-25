-- =====================================================================
-- El Convivio · Laboratorio del Poeta
-- Esquema de la base de datos para el piloto (modelo conceptual, §8 y
-- procedimiento, etapa B). Se pega entero en Supabase › SQL Editor › Run.
-- Se puede volver a correr: no borra datos que ya existan.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. Personas: perfil y presentación (§6.1)
-- ---------------------------------------------------------------------
create table if not exists public.perfiles (
  id                     uuid primary key references auth.users(id) on delete cascade,
  nombre                 text not null default '',
  foto_url               text,
  frase                  text check (char_length(frase)  <= 120),
  micro                  text check (char_length(micro)  <= 280),
  espera                 text check (char_length(espera) <= 200),
  etapa                  text not null default 'leer'
                         check (etapa in ('leer','senalar','explicar','proponer','compartir','acompanar')),
  es_admin               boolean not null default false,
  condiciones_aceptadas  timestamptz,
  creado_en              timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. Grupos, miembros e invitaciones (§2, §26.4)
-- ---------------------------------------------------------------------
create table if not exists public.grupos (
  id           uuid primary key default gen_random_uuid(),
  nombre       text not null,
  descripcion  text,
  creado_por   uuid references public.perfiles(id) on delete set null,
  creado_en    timestamptz not null default now()
);

create table if not exists public.miembros (
  grupo_id    uuid not null references public.grupos(id)   on delete cascade,
  usuario_id  uuid not null references public.perfiles(id) on delete cascade,
  rol         text not null default 'participante'
              check (rol in ('participante','coordinador','mentor')),
  unido_en    timestamptz not null default now(),
  primary key (grupo_id, usuario_id)
);

create table if not exists public.invitaciones (
  codigo      text primary key default replace(gen_random_uuid()::text, '-', ''),
  grupo_id    uuid not null references public.grupos(id) on delete cascade,
  vence       timestamptz,
  usos_max    int check (usos_max is null or usos_max > 0),
  usos        int not null default 0,
  creado_por  uuid references public.perfiles(id) on delete set null,
  creado_en   timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. Poemas, versiones (con su Huella) y comentarios anclados (§1)
-- ---------------------------------------------------------------------
create table if not exists public.poemas (
  id                uuid primary key default gen_random_uuid(),
  grupo_id          uuid not null references public.grupos(id)   on delete cascade,
  autor             uuid not null references public.perfiles(id) on delete cascade,
  titulo            text not null,
  reservado         boolean not null default false,   -- §20.4: no se usa en nada público
  final_con_nombre  boolean not null default false,   -- §20.3: única excepción al anonimato
  creado_en         timestamptz not null default now()
);

create table if not exists public.versiones (
  id         uuid primary key default gen_random_uuid(),
  poema_id   uuid not null references public.poemas(id) on delete cascade,
  numero     int  not null check (numero >= 1),
  texto      text not null,
  huella     text,                                     -- por qué cambió (§1.6)
  origen     text not null default 'autor' check (origen in ('autor','revisar-el-poema')),
  creado_en  timestamptz not null default now(),
  unique (poema_id, numero)
);

create table if not exists public.comentarios (
  id             uuid primary key default gen_random_uuid(),
  poema_id       uuid not null references public.poemas(id) on delete cascade,
  version_num    int  not null,
  autor          uuid references public.perfiles(id) on delete set null,
  tipo           text not null check (tipo in
                 ('funciona','no_funciona','interesante','pregunta','explicacion','marca_herramienta','respuesta')),
  verso          int,                                  -- ancla: verso (desde 1)
  palabra_desde  int,                                  -- ancla: primera palabra (desde 1)
  palabra_hasta  int,                                  -- ancla: última palabra
  recurso        text,                                 -- en una explicación: el recurso nombrado
  cuerpo         text not null default '',
  responde_a     uuid references public.comentarios(id) on delete cascade,
  estado         text not null default 'vivo' check (estado in ('vivo','resuelto')),
  creado_en      timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 4. Convites (§17)
-- ---------------------------------------------------------------------
create table if not exists public.convites (
  id               uuid primary key default gen_random_uuid(),
  grupo_id         uuid not null references public.grupos(id)   on delete cascade,
  autor            uuid not null references public.perfiles(id) on delete cascade,
  proposito        text not null,
  descripcion      text not null default '',
  cupo             int  not null default 1 check (cupo between 1 and 8),
  modalidad        text not null default 'En vivo por video',
  frecuencia       text not null default 'Una sola vez',
  horarios         text[] not null default '{}',
  estado           text not null default 'abierto' check (estado in ('abierto','cumplido','cerrado')),
  horario_elegido  text,
  creado_en        timestamptz not null default now()
);

create table if not exists public.convite_respuestas (
  convite_id  uuid not null references public.convites(id)  on delete cascade,
  usuario_id  uuid not null references public.perfiles(id)  on delete cascade,
  horarios    text[] not null default '{}',
  creado_en   timestamptz not null default now(),
  primary key (convite_id, usuario_id)
);

-- ---------------------------------------------------------------------
-- 5. Avisos (§9.4)
-- ---------------------------------------------------------------------
create table if not exists public.avisos (
  id          uuid primary key default gen_random_uuid(),
  usuario_id  uuid not null references public.perfiles(id) on delete cascade,
  tipo        text not null,
  texto       text not null,
  enlace      text,
  leido       boolean not null default false,
  creado_en   timestamptz not null default now()
);

create index if not exists poemas_grupo_idx       on public.poemas (grupo_id);
create index if not exists versiones_poema_idx    on public.versiones (poema_id);
create index if not exists comentarios_poema_idx  on public.comentarios (poema_id);
create index if not exists convites_grupo_idx     on public.convites (grupo_id);
create index if not exists avisos_usuario_idx     on public.avisos (usuario_id, leido);

-- ---------------------------------------------------------------------
-- 6. Funciones auxiliares para las reglas de acceso
--    (security definer: consultan miembros sin repetir las reglas)
-- ---------------------------------------------------------------------
create or replace function public.es_miembro(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros where grupo_id = g and usuario_id = auth.uid());
$$;

create or replace function public.es_coordinador(g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros
                 where grupo_id = g and usuario_id = auth.uid() and rol in ('coordinador','mentor'));
$$;

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select es_admin from perfiles where id = auth.uid()), false);
$$;

create or replace function public.grupo_de_poema(p uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select grupo_id from poemas where id = p;
$$;

create or replace function public.autor_de_poema(p uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select autor from poemas where id = p;
$$;

create or replace function public.grupo_de_convite(c uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select grupo_id from convites where id = c;
$$;

create or replace function public.comparte_grupo(u uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros a join miembros b on a.grupo_id = b.grupo_id
                 where a.usuario_id = auth.uid() and b.usuario_id = u);
$$;

-- ---------------------------------------------------------------------
-- 7. Acciones que necesitan permisos especiales
-- ---------------------------------------------------------------------

-- Al registrarse alguien, se le crea su perfil.
create or replace function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id, nombre) values (new.id, coalesce(split_part(new.email, '@', 1), ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists al_registrarse on auth.users;
create trigger al_registrarse after insert on auth.users
  for each row execute function public.crear_perfil();

-- Crear un grupo: solo un administrador; queda como coordinador.
create or replace function public.crear_grupo(p_nombre text, p_descripcion text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare g uuid;
begin
  if not es_admin() then raise exception 'Solo un administrador puede crear grupos'; end if;
  insert into grupos (nombre, descripcion, creado_por) values (p_nombre, p_descripcion, auth.uid())
    returning id into g;
  insert into miembros (grupo_id, usuario_id, rol) values (g, auth.uid(), 'coordinador');
  return g;
end $$;

-- Entrar con un enlace: da acceso solo a ese grupo (§26.4).
create or replace function public.usar_invitacion(p_codigo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare i invitaciones%rowtype;
begin
  if auth.uid() is null then raise exception 'Hay que entrar primero'; end if;
  select * into i from invitaciones where codigo = p_codigo for update;
  if not found then raise exception 'El enlace no es válido'; end if;
  if i.vence is not null and i.vence < now() then raise exception 'El enlace venció'; end if;
  if i.usos_max is not null and i.usos >= i.usos_max then raise exception 'El enlace ya no tiene usos'; end if;
  insert into miembros (grupo_id, usuario_id) values (i.grupo_id, auth.uid())
    on conflict do nothing;
  if found then update invitaciones set usos = usos + 1 where codigo = p_codigo; end if;
  return i.grupo_id;
end $$;

-- Aviso al autor cuando alguien comenta su poema.
create or replace function public.avisar_comentario() returns trigger
language plpgsql security definer set search_path = public as $$
declare a uuid; t text;
begin
  select autor, titulo into a, t from poemas where id = new.poema_id;
  if a is not null and a is distinct from new.autor then
    insert into avisos (usuario_id, tipo, texto, enlace)
    values (a, 'comentario', 'Nuevo comentario en «' || t || '»', '/convivio/h/' || new.poema_id);
  end if;
  return new;
end $$;

drop trigger if exists al_comentar on public.comentarios;
create trigger al_comentar after insert on public.comentarios
  for each row execute function public.avisar_comentario();

-- ---------------------------------------------------------------------
-- 8. Reglas de acceso (Row Level Security)
--    Cada persona ve solo lo de sus grupos; nadie ve otros grupos.
-- ---------------------------------------------------------------------
alter table public.perfiles            enable row level security;
alter table public.grupos              enable row level security;
alter table public.miembros            enable row level security;
alter table public.invitaciones        enable row level security;
alter table public.poemas              enable row level security;
alter table public.versiones           enable row level security;
alter table public.comentarios         enable row level security;
alter table public.convites            enable row level security;
alter table public.convite_respuestas  enable row level security;
alter table public.avisos              enable row level security;

do $$
declare r record;
begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- Perfiles: el propio y los de quienes comparten algún grupo (§6.1).
create policy perfiles_ver     on public.perfiles for select to authenticated
  using (id = auth.uid() or comparte_grupo(id));
create policy perfiles_editar  on public.perfiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and es_admin = (select p.es_admin from public.perfiles p where p.id = auth.uid()));

-- Grupos
create policy grupos_ver     on public.grupos for select to authenticated using (es_miembro(id));
create policy grupos_editar  on public.grupos for update to authenticated using (es_coordinador(id));

-- Miembros: se ven los del propio grupo; cada uno puede salir; el coordinador puede quitar.
create policy miembros_ver    on public.miembros for select to authenticated using (es_miembro(grupo_id));
create policy miembros_salir  on public.miembros for delete to authenticated
  using (usuario_id = auth.uid() or es_coordinador(grupo_id));

-- Invitaciones: solo el coordinador.
create policy invitaciones_ver    on public.invitaciones for select to authenticated using (es_coordinador(grupo_id));
create policy invitaciones_crear  on public.invitaciones for insert to authenticated
  with check (es_coordinador(grupo_id) and creado_por = auth.uid());
create policy invitaciones_borrar on public.invitaciones for delete to authenticated using (es_coordinador(grupo_id));

-- Poemas
create policy poemas_ver     on public.poemas for select to authenticated using (es_miembro(grupo_id));
create policy poemas_crear   on public.poemas for insert to authenticated
  with check (autor = auth.uid() and es_miembro(grupo_id));
create policy poemas_editar  on public.poemas for update to authenticated
  using (autor = auth.uid()) with check (autor = auth.uid());
create policy poemas_borrar  on public.poemas for delete to authenticated using (autor = auth.uid());

-- Versiones: las ve el grupo; solo el autor del poema publica versiones nuevas.
create policy versiones_ver    on public.versiones for select to authenticated
  using (es_miembro(grupo_de_poema(poema_id)));
create policy versiones_crear  on public.versiones for insert to authenticated
  with check (autor_de_poema(poema_id) = auth.uid());

-- Comentarios: los ve y los escribe el grupo; cada uno edita o borra los suyos;
-- el autor del poema puede marcarlos como resueltos.
create policy comentarios_ver     on public.comentarios for select to authenticated
  using (es_miembro(grupo_de_poema(poema_id)));
create policy comentarios_crear   on public.comentarios for insert to authenticated
  with check (autor = auth.uid() and es_miembro(grupo_de_poema(poema_id)));
create policy comentarios_editar  on public.comentarios for update to authenticated
  using (autor = auth.uid() or autor_de_poema(poema_id) = auth.uid());
create policy comentarios_borrar  on public.comentarios for delete to authenticated using (autor = auth.uid());

-- Convites
create policy convites_ver     on public.convites for select to authenticated using (es_miembro(grupo_id));
create policy convites_crear   on public.convites for insert to authenticated
  with check (autor = auth.uid() and es_miembro(grupo_id));
create policy convites_editar  on public.convites for update to authenticated using (autor = auth.uid());
create policy convites_borrar  on public.convites for delete to authenticated using (autor = auth.uid());

create policy respuestas_ver     on public.convite_respuestas for select to authenticated
  using (es_miembro(grupo_de_convite(convite_id)));
create policy respuestas_crear   on public.convite_respuestas for insert to authenticated
  with check (usuario_id = auth.uid() and es_miembro(grupo_de_convite(convite_id)));
create policy respuestas_editar  on public.convite_respuestas for update to authenticated using (usuario_id = auth.uid());
create policy respuestas_borrar  on public.convite_respuestas for delete to authenticated using (usuario_id = auth.uid());

-- Avisos: cada uno ve y marca los suyos.
create policy avisos_ver     on public.avisos for select to authenticated using (usuario_id = auth.uid());
create policy avisos_leer    on public.avisos for update to authenticated using (usuario_id = auth.uid());

-- ---------------------------------------------------------------------
-- 9. Permisos para la aplicación (la API no expone tablas por defecto)
-- ---------------------------------------------------------------------
revoke all on all tables    in schema public from anon;
revoke all on all functions in schema public from anon, public;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant execute on function
  public.es_miembro(uuid), public.es_coordinador(uuid), public.es_admin(),
  public.grupo_de_poema(uuid), public.autor_de_poema(uuid), public.grupo_de_convite(uuid),
  public.comparte_grupo(uuid), public.crear_grupo(text, text), public.usar_invitacion(text)
  to authenticated;

-- ---------------------------------------------------------------------
-- 10. Fotos de presentación (§6.1): cada uno sube solo a su carpeta.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true)
  on conflict (id) do nothing;

drop policy if exists fotos_subir  on storage.objects;
drop policy if exists fotos_cambiar on storage.objects;
drop policy if exists fotos_borrar on storage.objects;
create policy fotos_subir   on storage.objects for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy fotos_cambiar on storage.objects for update to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy fotos_borrar  on storage.objects for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);

select 'El Convivio: base de datos lista' as resultado;
