-- El Convivio · Tercera parte
-- Anclas de varios fragmentos (modelo, §1.2): un comentario puede referirse a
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

select 'El Convivio: tercera parte lista' as resultado;
