-- Convivio · undécima parte: el nombre de la Mesa abierta
-- Se puede correr más de una vez sin problema.
--   · El aviso de un evento nuevo dice «Mesa abierta» (antes decía «Mesa larga»).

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
revoke all on function public.avisar_evento() from public, anon;

select 'Convivio: undécima parte lista' as resultado;
