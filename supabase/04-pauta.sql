-- El Convivio · Cuarta parte (se puede correr más de una vez)
-- La pauta del autor (modelo, §21; decisión 36): qué busca con el poema.
--   pauta = { aspectos: [texto], nota: texto, consejo: sí/no,
--             version: número, protegidas: [[verso, desde, hasta], ...] }
-- aspectos: en qué quiere que se centren; nota: lo que más le preocupa;
-- consejo: si además acepta consejos generales; protegidas: lo que no se toca,
-- en la versión indicada.

alter table public.poemas add column if not exists pauta jsonb
  check (pauta is null or jsonb_typeof(pauta) = 'object');
alter table public.comentarios add column if not exists aspecto text
  check (aspecto is null or length(aspecto) <= 40);

-- Lo que no se toca se cumple también en la base: nadie (salvo el autor) puede
-- anclar un comentario en una parte protegida de esa versión.
create or replace function public.respetar_pauta() returns trigger
language plpgsql security definer set search_path = public as $$
declare pa jsonb; a uuid; t jsonb; z jsonb;
begin
  if new.responde_a is not null or new.verso is null then return new; end if;
  select pauta, autor into pa, a from poemas where id = new.poema_id;
  if pa is null or a = new.autor or jsonb_typeof(pa->'protegidas') is distinct from 'array'
     or coalesce((pa->>'version')::int, -1) <> new.version_num then
    return new;
  end if;
  for t in select * from jsonb_array_elements(coalesce(new.anclas,
      jsonb_build_array(jsonb_build_array(new.verso, coalesce(new.palabra_desde, 1), coalesce(new.palabra_hasta, 999))))) loop
    for z in select * from jsonb_array_elements(pa->'protegidas') loop
      if (t->>0)::int = (z->>0)::int and (t->>1)::int <= (z->>2)::int and (z->>1)::int <= (t->>2)::int then
        raise exception 'El autor pidió que esa parte del poema no se toque';
      end if;
    end loop;
  end loop;
  return new;
end $$;
drop trigger if exists al_comentar_pauta on public.comentarios;
create trigger al_comentar_pauta before insert on public.comentarios
  for each row execute function public.respetar_pauta();

select 'El Convivio: cuarta parte lista' as resultado;
