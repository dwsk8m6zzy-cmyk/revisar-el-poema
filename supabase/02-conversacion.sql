-- =====================================================================
-- El Convivio · Segunda parte
-- Conversación sobre los comentarios (modelo, §1.7): respuestas de un solo nivel,
-- «¿Por qué?» y «A mí también». Códigos de invitación. Administradores por correo.
-- Se corre después de 01-esquema.sql. Se puede volver a correr.
-- =====================================================================

-- Códigos de invitación: con gen_random_uuid(), que es del núcleo de PostgreSQL
-- y no depende de los permisos de una extensión.
alter table public.invitaciones alter column codigo set default replace(gen_random_uuid()::text, '-', '');

-- Una respuesta responde a un comentario, no a otra respuesta (un solo nivel),
-- y hereda el ancla del comentario.
create or replace function public.respuesta_un_nivel() returns trigger
language plpgsql security definer set search_path = public as $$
declare padre comentarios%rowtype;
begin
  if new.responde_a is null then return new; end if;
  select * into padre from comentarios where id = new.responde_a;
  if not found then raise exception 'El comentario no existe'; end if;
  if padre.responde_a is not null then raise exception 'Se responde al comentario, no a otra respuesta'; end if;
  if padre.poema_id <> new.poema_id then raise exception 'La respuesta va en el mismo poema'; end if;
  if new.tipo <> 'explicacion' and new.tipo <> 'respuesta' then new.tipo := 'respuesta'; end if;
  new.version_num   := padre.version_num;
  new.verso         := padre.verso;
  new.palabra_desde := padre.palabra_desde;
  new.palabra_hasta := padre.palabra_hasta;
  return new;
end $$;

drop trigger if exists al_responder on public.comentarios;
create trigger al_responder before insert on public.comentarios
  for each row execute function public.respuesta_un_nivel();

-- «Probalo»: una enmienda puede citar el comentario al que responde, sin anidarse.
alter table public.comentarios add column if not exists cita uuid references public.comentarios(id) on delete set null;
alter table public.comentarios drop constraint if exists comentarios_tipo_check;
alter table public.comentarios add constraint comentarios_tipo_check check (tipo in
  ('funciona','no_funciona','interesante','pregunta','explicacion','marca_herramienta','respuesta','enmienda'));
alter table public.comentarios add column if not exists enmienda_op    text;
alter table public.comentarios add column if not exists enmienda_texto text;

-- «¿Por qué?» y «A mí también»: una por persona y por comentario.
create table if not exists public.reacciones (
  comentario_id  uuid not null references public.comentarios(id) on delete cascade,
  usuario_id     uuid not null references public.perfiles(id)    on delete cascade,
  tipo           text not null check (tipo in ('por_que','coincido')),
  creado_en      timestamptz not null default now(),
  primary key (comentario_id, usuario_id, tipo)
);

create or replace function public.poema_de_comentario(c uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select poema_id from comentarios where id = c;
$$;

alter table public.reacciones enable row level security;
drop policy if exists reacciones_ver    on public.reacciones;
drop policy if exists reacciones_crear  on public.reacciones;
drop policy if exists reacciones_borrar on public.reacciones;
create policy reacciones_ver on public.reacciones for select to authenticated
  using (es_miembro(grupo_de_poema(poema_de_comentario(comentario_id))));
-- Nadie se pregunta «por qué» ni coincide consigo mismo.
create policy reacciones_crear on public.reacciones for insert to authenticated
  with check (usuario_id = auth.uid()
              and es_miembro(grupo_de_poema(poema_de_comentario(comentario_id)))
              and (select autor from public.comentarios where id = comentario_id) is distinct from auth.uid());
create policy reacciones_borrar on public.reacciones for delete to authenticated using (usuario_id = auth.uid());

grant select, insert, delete on public.reacciones to authenticated;
revoke all on public.reacciones from anon;
grant execute on function public.poema_de_comentario(uuid) to authenticated;
revoke all on function public.respuesta_un_nivel() from public, anon;

-- Avisos: «¿Por qué?» le llega a quien comentó; una respuesta, al autor del comentario.
create or replace function public.avisar_reaccion() returns trigger
language plpgsql security definer set search_path = public as $$
declare a uuid; p uuid; n text;
begin
  if new.tipo <> 'por_que' then return new; end if;
  select autor, poema_id into a, p from comentarios where id = new.comentario_id;
  select nombre into n from perfiles where id = new.usuario_id;
  if a is not null then
    insert into avisos (usuario_id, tipo, texto, enlace)
    values (a, 'por_que', coalesce(n, 'Alguien') || ' quiere saber por qué', '/convivio/h/' || p);
  end if;
  return new;
end $$;
drop trigger if exists al_reaccionar on public.reacciones;
create trigger al_reaccionar after insert on public.reacciones
  for each row execute function public.avisar_reaccion();

create or replace function public.avisar_comentario() returns trigger
language plpgsql security definer set search_path = public as $$
declare a uuid; t text; destinatario uuid; texto text;
begin
  select autor, titulo into a, t from poemas where id = new.poema_id;
  if new.responde_a is not null then
    select autor into destinatario from comentarios where id = new.responde_a;
    texto := 'Respondieron tu comentario en «' || t || '»';
  else
    destinatario := a;
    texto := 'Nuevo comentario en «' || t || '»';
  end if;
  if destinatario is not null and destinatario is distinct from new.autor then
    insert into avisos (usuario_id, tipo, texto, enlace) values (destinatario, 'comentario', texto, '/convivio/h/' || new.poema_id);
  end if;
  return new;
end $$;

-- Administradores: quien se registre con un correo de esta lista entra como administrador.
-- La tabla no se expone a la aplicación (sin reglas de lectura). Los correos se cargan
-- desde el SQL Editor, nunca desde este archivo, que es público.
create table if not exists public.administradores (email text primary key);
alter table public.administradores enable row level security;
revoke all on public.administradores from anon, authenticated;

create or replace function public.crear_perfil() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into perfiles (id, nombre, es_admin)
  values (new.id, coalesce(split_part(new.email, '@', 1), ''),
          exists (select 1 from administradores where lower(email) = lower(new.email)))
  on conflict (id) do nothing;
  return new;
end $$;

select 'El Convivio: segunda parte lista' as resultado;
