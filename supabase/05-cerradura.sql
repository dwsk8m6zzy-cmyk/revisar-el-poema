-- El Convivio · Quinta parte (se puede correr más de una vez)
-- La cerradura del enlace de invitación (decisión 40): el enlace es siempre el
-- mismo; quien coordina lo abre y lo cierra. Cerrado, no suma a nadie.

alter table public.invitaciones add column if not exists activa boolean not null default true;

drop policy if exists invitaciones_editar on public.invitaciones;
create policy invitaciones_editar on public.invitaciones for update to authenticated
  using (es_coordinador(grupo_id)) with check (es_coordinador(grupo_id));

create or replace function public.usar_invitacion(p_codigo text)
returns uuid language plpgsql security definer set search_path = public as $$
declare i invitaciones%rowtype;
begin
  if auth.uid() is null then raise exception 'Hay que entrar primero'; end if;
  select * into i from invitaciones where codigo = p_codigo for update;
  if not found then raise exception 'El enlace no es válido'; end if;
  -- Quien ya es miembro entra igual, aunque el enlace esté cerrado.
  if exists (select 1 from miembros where grupo_id = i.grupo_id and usuario_id = auth.uid()) then
    return i.grupo_id;
  end if;
  if not i.activa then raise exception 'La inscripción a este grupo está cerrada por ahora'; end if;
  if i.vence is not null and i.vence < now() then raise exception 'El enlace venció'; end if;
  if i.usos_max is not null and i.usos >= i.usos_max then raise exception 'El enlace ya no tiene usos'; end if;
  insert into miembros (grupo_id, usuario_id) values (i.grupo_id, auth.uid())
    on conflict do nothing;
  if found then update invitaciones set usos = usos + 1 where codigo = p_codigo; end if;
  return i.grupo_id;
end $$;

select 'El Convivio: quinta parte lista' as resultado;
