-- El Convivio — sexta parte: «Me sirvió» y roles en el grupo.
-- Se puede correr más de una vez sin problema.

-- 1. «Me sirvió»: el autor del poema le avisa a quien comentó que su lectura lo ayudó.
alter table public.reacciones drop constraint if exists reacciones_tipo_check;
alter table public.reacciones add constraint reacciones_tipo_check check (tipo in ('por_que','coincido','sirvio'));

drop policy if exists reacciones_crear on public.reacciones;
create policy reacciones_crear on public.reacciones for insert to authenticated
  with check (usuario_id = auth.uid()
              and es_miembro(grupo_de_poema(poema_de_comentario(comentario_id)))
              and (select autor from public.comentarios where id = comentario_id) is distinct from auth.uid()
              -- «Me sirvió» lo marca solo el autor del poema.
              and (tipo <> 'sirvio' or autor_de_poema(poema_de_comentario(comentario_id)) = auth.uid()));

create or replace function public.avisar_reaccion() returns trigger
language plpgsql security definer set search_path = public as $$
declare a uuid; p uuid; n text;
begin
  if new.tipo not in ('por_que', 'sirvio') then return new; end if;
  select autor, poema_id into a, p from comentarios where id = new.comentario_id;
  select nombre into n from perfiles where id = new.usuario_id;
  if a is not null then
    insert into avisos (usuario_id, tipo, texto, enlace)
    values (a, new.tipo,
            case when new.tipo = 'por_que' then coalesce(n, 'Alguien') || ' quiere saber por qué'
                 else 'A ' || coalesce(n, 'el autor') || ' le sirvió tu lectura' end,
            '/convivio/h/' || p);
  end if;
  return new;
end $$;

-- 2. Roles: quien coordina (o es mentor) puede cambiar el rol de los demás miembros de su grupo.
--    Solo la columna «rol»: nadie puede mover a alguien de grupo ni cambiar su propio rol.
revoke update on public.miembros from authenticated;
grant update (rol) on public.miembros to authenticated;
drop policy if exists miembros_rol on public.miembros;
create policy miembros_rol on public.miembros for update to authenticated
  using (es_coordinador(grupo_id) and usuario_id <> auth.uid())
  with check (es_coordinador(grupo_id) and usuario_id <> auth.uid());

select 'El Convivio: sexta parte lista' as resultado;
