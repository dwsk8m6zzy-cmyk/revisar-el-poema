-- El Convivio · novena parte: encuentros entre personas
-- Se puede correr más de una vez sin problema.
--   · Perfil: proyecto en curso, qué doy y qué busco.
--   · Primera lectura garantizada: el primer poema de alguien avisa al grupo.
--   · Invitar a alguien con un menú: leer un poema mío, sumarse a mi grupo, hacer un convite juntos.
--   · Convites que escriben desde una imagen o un sonido: el inductor (foto, YouTube o audio).

-- ---------------------------------------------------------------------
-- 1. Perfil: proyecto, doy y busco
-- ---------------------------------------------------------------------
alter table public.perfiles add column if not exists proyecto text check (char_length(proyecto) <= 200);
alter table public.perfiles add column if not exists doy      text check (char_length(doy) <= 200);
alter table public.perfiles add column if not exists busco    text check (char_length(busco) <= 200);

-- Convites que escriben desde una imagen o un sonido: el enlace al inductor.
alter table public.convites add column if not exists inductor text check (char_length(inductor) <= 500);

-- Quién mandó cada aviso (para las invitaciones y su límite diario).
alter table public.avisos add column if not exists de uuid references public.perfiles(id) on delete set null;

-- ---------------------------------------------------------------------
-- 2. Primera lectura garantizada: el primer poema propio en un grupo avisa a los demás
-- ---------------------------------------------------------------------
create or replace function public.avisar_primer_poema() returns trigger
language plpgsql security definer set search_path = public as $$
declare nom text;
begin
  if new.autor_externo is not null and new.autor_externo <> '' then return new; end if;
  if exists (select 1 from poemas where grupo_id = new.grupo_id and autor = new.autor and id <> new.id
             and (autor_externo is null or autor_externo = '')) then return new; end if;
  select nombre into nom from perfiles where id = new.autor;
  insert into avisos (usuario_id, tipo, texto, enlace, de)
  select m.usuario_id, 'bienvenida',
         coalesce(nom, 'Alguien') || ' subió su primer poema al grupo. Sé de las primeras lecturas.',
         '/convivio/h/' || new.id, new.autor
  from miembros m where m.grupo_id = new.grupo_id and m.usuario_id <> new.autor;
  return new;
end $$;
drop trigger if exists avisar_primer_poema on public.poemas;
create trigger avisar_primer_poema after insert on public.poemas
  for each row execute function public.avisar_primer_poema();

-- ---------------------------------------------------------------------
-- 3. Invitar a alguien: solo a quien conocés (un grupo en común o un convite en común),
--    hasta 10 invitaciones por día
-- ---------------------------------------------------------------------
create or replace function public.invitar(p_usuario uuid, p_tipo text, p_ref uuid default null)
returns text language plpgsql security definer set search_path = public as $$
declare yo uuid := auth.uid(); nom text; tit text; gnom text; cod text;
begin
  if yo is null or p_usuario is null or p_usuario = yo then raise exception 'Invitación no válida'; end if;
  if not (comparte_grupo(p_usuario) or se_conocen(p_usuario)) then
    raise exception 'Solo podés invitar a personas que conocés en el Convivio';
  end if;
  if (select count(*) from avisos where de = yo and tipo like 'invitacion%' and creado_en > now() - interval '1 day') >= 10 then
    raise exception 'Ya mandaste muchas invitaciones hoy. Probá mañana.';
  end if;
  select nombre into nom from perfiles where id = yo; nom := coalesce(nom, 'Alguien');

  if p_tipo = 'leer' then
    select titulo into tit from poemas where id = p_ref and autor = yo;
    if tit is null then raise exception 'Ese poema no es tuyo'; end if;
    if not exists (select 1 from poemas p join miembros m on m.grupo_id = p.grupo_id where p.id = p_ref and m.usuario_id = p_usuario) then
      raise exception 'Esa persona no está en el grupo de ese poema';
    end if;
    insert into avisos (usuario_id, tipo, texto, enlace, de)
    values (p_usuario, 'invitacion_leer', nom || ' te invita a leer «' || tit || '».', '/convivio/h/' || p_ref, yo);

  elsif p_tipo = 'grupo' then
    if not es_coordinador(p_ref) then raise exception 'Solo quien coordina invita a su grupo'; end if;
    if exists (select 1 from miembros where grupo_id = p_ref and usuario_id = p_usuario) then
      raise exception 'Esa persona ya está en el grupo';
    end if;
    select nombre into gnom from grupos where id = p_ref;
    insert into invitaciones (grupo_id, vence, usos_max, creado_por)
    values (p_ref, now() + interval '14 days', 1, yo) returning codigo into cod;
    insert into avisos (usuario_id, tipo, texto, enlace, de)
    values (p_usuario, 'invitacion_grupo', nom || ' te invita a sumarte a «' || gnom || '».', '/convivio/i/' || cod, yo);

  elsif p_tipo = 'convite' then
    if p_ref is null or not es_miembro(p_ref)
       or not exists (select 1 from miembros where grupo_id = p_ref and usuario_id = p_usuario) then
      raise exception 'Elegí un grupo que compartan';
    end if;
    insert into avisos (usuario_id, tipo, texto, enlace, de)
    values (p_usuario, 'invitacion_convite', nom || ' quiere hacer un convite con vos. Mirá sus convites o proponé uno.', '/convivio/g/' || p_ref || '/convites', yo);

  else raise exception 'Invitación no válida';
  end if;
  return 'ok';
end $$;
revoke all on function public.invitar(uuid, text, uuid), public.avisar_primer_poema() from public, anon;
grant execute on function public.invitar(uuid, text, uuid) to authenticated;

create index if not exists avisos_de_idx on public.avisos (de, creado_en);

select 'El Convivio: novena parte lista' as resultado;
