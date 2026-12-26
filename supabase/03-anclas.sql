-- El Convivio · Tercera parte (se puede correr más de una vez)
-- 1. Anclas de varios fragmentos (modelo, §1.2): un comentario puede referirse a
-- partes de distintos versos a la vez. El ancla es una unión finita de tramos
-- [verso, palabra_desde, palabra_hasta]. Las columnas verso, palabra_desde y
-- palabra_hasta guardan el primer tramo, para lo que ya existe.

alter table public.comentarios add column if not exists anclas jsonb;
alter table public.comentarios drop constraint if exists comentarios_anclas_check;
alter table public.comentarios add constraint comentarios_anclas_check check (
  anclas is null or (jsonb_typeof(anclas) = 'array' and jsonb_array_length(anclas) between 1 and 80));

-- Una respuesta hereda el ancla completa de su comentario.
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
  new.anclas        := padre.anclas;
  return new;
end $$;

-- 2. Comparaciones entre poemas (modelo, §1.2, decisión 34). El comentario vive en
-- un poema (su casa) y nombra tramos de otros poemas del mismo grupo. Cada poema
-- comparado es una fila de «comparados»; anclas nulas quieren decir el poema entero.
alter table public.comentarios drop constraint if exists comentarios_tipo_check;
alter table public.comentarios add constraint comentarios_tipo_check check (tipo in
  ('funciona','no_funciona','interesante','pregunta','explicacion','marca_herramienta','respuesta','enmienda','comparacion','micropoema'));

create table if not exists public.comparados (
  comentario_id  uuid not null references public.comentarios(id) on delete cascade,
  poema_id       uuid not null references public.poemas(id)      on delete cascade,
  version_num    int  not null check (version_num >= 1),
  anclas         jsonb check (anclas is null or (jsonb_typeof(anclas) = 'array' and jsonb_array_length(anclas) between 1 and 80)),
  creado_en      timestamptz not null default now(),
  primary key (comentario_id, poema_id)
);
create index if not exists comparados_poema_idx on public.comparados (poema_id);

create or replace function public.autor_de_comentario(c uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select autor from comentarios where id = c;
$$;
create or replace function public.poema_reservado(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select reservado from poemas where id = p), false);
$$;

alter table public.comparados enable row level security;
drop policy if exists comparados_ver    on public.comparados;
drop policy if exists comparados_crear  on public.comparados;
drop policy if exists comparados_borrar on public.comparados;
create policy comparados_ver on public.comparados for select to authenticated
  using (es_miembro(grupo_de_poema(poema_id)));
-- Solo el autor del comentario; solo poemas del mismo grupo, distintos de la casa;
-- un poema reservado, solo si lo compara su propio autor.
create policy comparados_crear on public.comparados for insert to authenticated
  with check (
    autor_de_comentario(comentario_id) = auth.uid()
    and poema_id <> poema_de_comentario(comentario_id)
    and grupo_de_poema(poema_id) = grupo_de_poema(poema_de_comentario(comentario_id))
    and es_miembro(grupo_de_poema(poema_id))
    and (not poema_reservado(poema_id) or autor_de_poema(poema_id) = auth.uid()));
create policy comparados_borrar on public.comparados for delete to authenticated
  using (autor_de_comentario(comentario_id) = auth.uid());
grant select, insert, delete on public.comparados to authenticated;
revoke all on public.comparados from anon;

-- Aviso al autor del poema comparado.
create or replace function public.avisar_comparacion() returns trigger
language plpgsql security definer set search_path = public as $$
declare quien uuid; casa uuid; destinatario uuid; quien_nombre text; t_casa text; t_este text;
begin
  select autor, poema_id into quien, casa from comentarios where id = new.comentario_id;
  select autor, titulo into destinatario, t_este from poemas where id = new.poema_id;
  select titulo into t_casa from poemas where id = casa;
  select coalesce(nullif(p.nombre, ''), 'Alguien') into quien_nombre from perfiles p where p.id = quien;
  if destinatario is not null and destinatario is distinct from quien then
    insert into avisos (usuario_id, tipo, texto, enlace)
    values (destinatario, 'comparacion', coalesce(quien_nombre, 'Alguien') || ' comparó «' || t_este || '» con «' || t_casa || '»', '/convivio/h/' || new.poema_id);
  end if;
  return new;
end $$;
drop trigger if exists al_comparar on public.comparados;
create trigger al_comparar after insert on public.comparados
  for each row execute function public.avisar_comparacion();

-- 3. Poemas de otros autores (decisión 35): quien sube un poema ajeno anota de quién
-- es y, si quiere, de dónde lo tomó. Es un dato, no una restricción.
alter table public.poemas add column if not exists autor_externo text check (autor_externo is null or length(autor_externo) <= 120);
alter table public.poemas add column if not exists fuente        text check (fuente is null or length(fuente) <= 200);

-- 4. Convites con foco (decisión 35): una pregunta orientadora y, si se quiere, un poema
-- del grupo sobre el que se trabaja.
alter table public.convites add column if not exists pregunta text check (pregunta is null or length(pregunta) <= 300);
alter table public.convites add column if not exists poema_id uuid references public.poemas(id) on delete set null;

create or replace function public.convite_poema_del_grupo() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.poema_id is not null and grupo_de_poema(new.poema_id) is distinct from new.grupo_id then
    raise exception 'El poema del convite tiene que ser del mismo grupo';
  end if;
  return new;
end $$;
drop trigger if exists al_proponer_convite on public.convites;
create trigger al_proponer_convite before insert or update on public.convites
  for each row execute function public.convite_poema_del_grupo();

select 'El Convivio: tercera parte lista' as resultado;
