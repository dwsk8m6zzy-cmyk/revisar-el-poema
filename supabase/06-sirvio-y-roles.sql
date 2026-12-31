-- El Convivio — sexta parte: «Me sirvió», roles en el grupo, editar comentarios y permisos más finos.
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

-- Permisos finos: cada tabla deja cambiar solo las columnas que la aplicación cambia.
-- Antes, quien podía modificar una fila podía cambiar también a qué poema, grupo o autor pertenecía.
alter table public.comentarios add column if not exists editado_en timestamptz;
revoke update on public.comentarios from authenticated;
grant update (estado, cuerpo) on public.comentarios to authenticated;
-- El texto de un comentario solo lo cambia quien lo escribió; queda la fecha del cambio.
create or replace function public.al_editar_comentario() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.cuerpo is distinct from old.cuerpo then
    if auth.uid() is not null and old.autor <> auth.uid() then
      raise exception 'Solo quien escribió el comentario puede cambiar su texto';
    end if;
    new.editado_en := now();
  end if;
  return new;
end $$;
revoke all on function public.al_editar_comentario() from public, anon;
drop trigger if exists al_editar_comentario on public.comentarios;
create trigger al_editar_comentario before update on public.comentarios
  for each row execute function public.al_editar_comentario();

revoke update on public.poemas from authenticated;
grant update (titulo, pauta) on public.poemas to authenticated;
revoke update on public.convites from authenticated;
grant update (estado, horario_elegido) on public.convites to authenticated;
revoke update on public.avisos from authenticated;
grant update (leido) on public.avisos to authenticated;
revoke update on public.invitaciones from authenticated;
grant update (activa) on public.invitaciones to authenticated;
revoke update on public.grupos from authenticated;
grant update (nombre, descripcion) on public.grupos to authenticated;
-- Sumarse a un convite: la respuesta queda siempre en un convite del propio grupo.
drop policy if exists respuestas_editar on public.convite_respuestas;
create policy respuestas_editar on public.convite_respuestas for update to authenticated
  using (usuario_id = auth.uid())
  with check (usuario_id = auth.uid() and es_miembro(grupo_de_convite(convite_id)));

-- Índices para cuando los grupos crezcan: «mis grupos» busca por persona y «Tu forma de leer» por autor.
create index if not exists miembros_usuario_idx    on public.miembros (usuario_id);
create index if not exists comentarios_autor_idx   on public.comentarios (autor);
create index if not exists comentarios_responde_idx on public.comentarios (responde_a);

select 'El Convivio: sexta parte lista' as resultado;
