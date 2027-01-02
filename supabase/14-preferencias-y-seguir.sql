-- Convivio · decimocuarta parte: perfil ampliado, qué recibe cada uno, seguir una Hoja y Sobremesa con IA e imagen
-- Se puede correr más de una vez sin problema.
--   · Perfil: lenguaje artístico, géneros, rol e institución (para abrirse más adelante a otras artes).
--   · Qué recibo: cada uno decide si acepta invitaciones a leer, a convites, a otros grupos y consultas.
--     Si no, quien lo invita ve «Esa persona no recibe ... por ahora».
--   · Seguir una Hoja sin comentar: llegan avisos de cada comentario nuevo y de cada versión nueva
--     (por correo o Telegram también, si la persona lo eligió en la parte 13).
--   · Sobremesa: dos tipos nuevos, «Para la IA» (una pregunta o instrucción útil) e «Imagen».

-- ---------------------------------------------------------------------
-- 1. Perfil ampliado
-- ---------------------------------------------------------------------
alter table public.perfiles add column if not exists lenguaje text;
alter table public.perfiles add column if not exists generos text[] not null default '{}';
alter table public.perfiles add column if not exists rol_arte text;
alter table public.perfiles add column if not exists institucion_tipo text;
alter table public.perfiles add column if not exists institucion text;
alter table public.perfiles add column if not exists recibe text[] not null default '{leer,convite,grupo,consulta}';

alter table public.perfiles drop constraint if exists perfiles_lenguaje_ok;
alter table public.perfiles add constraint perfiles_lenguaje_ok check (lenguaje is null or lenguaje in ('literatura','musica','cine','artes_visuales','teatro','danza','otro'));
alter table public.perfiles drop constraint if exists perfiles_generos_ok;
alter table public.perfiles add constraint perfiles_generos_ok check (cardinality(generos) <= 8 and array_to_string(generos, '') !~ '[<>]');
alter table public.perfiles drop constraint if exists perfiles_rol_arte_ok;
alter table public.perfiles add constraint perfiles_rol_arte_ok check (rol_arte is null or rol_arte in ('alumno','profesor','mentor','autor','investigador','visitante','sin_clasificar'));
alter table public.perfiles drop constraint if exists perfiles_institucion_ok;
alter table public.perfiles add constraint perfiles_institucion_ok check ((institucion_tipo is null or institucion_tipo in ('universidad','centro_cultural','fundacion','escuela','taller','otra')) and (institucion is null or char_length(institucion) <= 120));
alter table public.perfiles drop constraint if exists perfiles_recibe_ok;
alter table public.perfiles add constraint perfiles_recibe_ok check (recibe <@ array['leer','convite','grupo','consulta']::text[]);

-- ---------------------------------------------------------------------
-- 2. Qué recibo: invitaciones y consultas respetan la decisión de cada uno
-- ---------------------------------------------------------------------
create or replace function public.respetar_recibe_aviso() returns trigger
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  if new.tipo like 'invitacion\_%' then
    k := substr(new.tipo, 12);  -- leer, grupo, convite
    if not exists (select 1 from perfiles where id = new.usuario_id and k = any(recibe)) then
      raise exception 'Esa persona no recibe invitaciones de ese tipo por ahora';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists respetar_recibe_aviso on public.avisos;
create trigger respetar_recibe_aviso before insert on public.avisos
  for each row execute function public.respetar_recibe_aviso();

create or replace function public.respetar_recibe_consulta() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from perfiles where id = new.para and 'consulta' = any(recibe)) then
    raise exception 'Esa persona no recibe consultas por ahora';
  end if;
  return new;
end $$;
drop trigger if exists respetar_recibe_consulta on public.consultas;
create trigger respetar_recibe_consulta before insert on public.consultas
  for each row execute function public.respetar_recibe_consulta();

-- ---------------------------------------------------------------------
-- 3. Seguir una Hoja
-- ---------------------------------------------------------------------
create table if not exists public.seguimientos (
  usuario_id uuid not null default auth.uid() references public.perfiles(id) on delete cascade,
  poema_id   uuid not null references public.poemas(id) on delete cascade,
  creado_en  timestamptz not null default now(),
  primary key (usuario_id, poema_id)
);
alter table public.seguimientos enable row level security;
grant select, insert, delete on public.seguimientos to authenticated;
drop policy if exists seguir_ver on public.seguimientos;
create policy seguir_ver on public.seguimientos for select to authenticated using (usuario_id = auth.uid());
drop policy if exists seguir_alta on public.seguimientos;
create policy seguir_alta on public.seguimientos for insert to authenticated
  with check (usuario_id = auth.uid() and es_miembro(grupo_de_poema(poema_id)));
drop policy if exists seguir_baja on public.seguimientos;
create policy seguir_baja on public.seguimientos for delete to authenticated using (usuario_id = auth.uid());

create or replace function public.avisar_seguidores_comentario() returns trigger
language plpgsql security definer set search_path = public as $$
declare tit text; aut uuid; nom text; padre uuid;
begin
  select titulo, autor into tit, aut from poemas where id = new.poema_id;
  select nombre into nom from perfiles where id = new.autor;
  select autor into padre from comentarios where id = new.responde_a;
  insert into avisos (usuario_id, tipo, texto, enlace, de)
  select s.usuario_id, 'seguimiento', coalesce(nom, 'Alguien') || ' comentó «' || coalesce(tit, 'un poema') || '», que seguís.', '/convivio/h/' || new.poema_id, new.autor
  from seguimientos s
  where s.poema_id = new.poema_id and s.usuario_id is distinct from new.autor
    and s.usuario_id is distinct from aut and s.usuario_id is distinct from padre
    and es_miembro_de(s.usuario_id, grupo_de_poema(new.poema_id));
  return new;
end $$;

create or replace function public.avisar_seguidores_version() returns trigger
language plpgsql security definer set search_path = public as $$
declare tit text; aut uuid;
begin
  if new.numero < 2 then return new; end if;
  select titulo, autor into tit, aut from poemas where id = new.poema_id;
  insert into avisos (usuario_id, tipo, texto, enlace)
  select s.usuario_id, 'seguimiento', '«' || coalesce(tit, 'Un poema') || '», que seguís, tiene una versión nueva.', '/convivio/h/' || new.poema_id
  from seguimientos s
  where s.poema_id = new.poema_id and s.usuario_id is distinct from aut
    and es_miembro_de(s.usuario_id, grupo_de_poema(new.poema_id));
  return new;
end $$;

-- Pertenencia de otra persona (las funciones de arriba corren como el sistema).
create or replace function public.es_miembro_de(u uuid, g uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from miembros where usuario_id = u and grupo_id = g);
$$;

drop trigger if exists avisar_seguidores_comentario on public.comentarios;
create trigger avisar_seguidores_comentario after insert on public.comentarios
  for each row execute function public.avisar_seguidores_comentario();
drop trigger if exists avisar_seguidores_version on public.versiones;
create trigger avisar_seguidores_version after insert on public.versiones
  for each row execute function public.avisar_seguidores_version();

-- ---------------------------------------------------------------------
-- 4. Sobremesa: «Para la IA» e «Imagen»
-- ---------------------------------------------------------------------
alter table public.sobremesa drop constraint if exists sobremesa_tipo_check;
alter table public.sobremesa add constraint sobremesa_tipo_check check (tipo in ('noticia','libro','evento','convocatoria','enlace','ia','imagen'));
alter table public.sobremesa drop constraint if exists sobremesa_nota_check;
alter table public.sobremesa add constraint sobremesa_nota_check check (char_length(nota) <= case when tipo = 'ia' then 1500 else 300 end);

revoke all on function public.respetar_recibe_aviso(), public.respetar_recibe_consulta(), public.avisar_seguidores_comentario(), public.avisar_seguidores_version(), public.es_miembro_de(uuid, uuid) from public, anon, authenticated;

select 'Convivio: decimocuarta parte lista' as resultado;
