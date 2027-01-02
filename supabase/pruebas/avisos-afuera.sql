-- Prueba de la decimotercera parte sobre un PostgreSQL local y vacío, con auth, vault, net y cron simulados.
-- psql -v ON_ERROR_STOP=1 -f avisos-afuera.sql (se corre desde supabase/pruebas)
\set QUIET on
set client_min_messages = warning;
create role anon; create role authenticated;
create schema auth; create schema vault; create schema net; create schema cron; create schema extensions;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('prueba.yo', true), '')::uuid $$;
create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique, secret text);
create view vault.decrypted_secrets as select id, name, secret as decrypted_secret from vault.secrets;
create function vault.create_secret(s text, n text) returns uuid language sql as $$ insert into vault.secrets (name, secret) values (n, s) returning id $$;
create function vault.update_secret(i uuid, s text) returns void language sql as $$ update vault.secrets set secret = s where id = i $$;
create table net.cola (id bigserial primary key, url text, body jsonb, params jsonb, headers jsonb);
create table net._http_response (id bigint, status_code int, content text, error_msg text, created timestamptz default now());
create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 2000) returns bigint language sql as $$ insert into net.cola (url, body, params, headers) values (url, body, params, headers) returning id $$;
create function net.http_get(url text, params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 2000) returns bigint language sql strict as $$ insert into net.cola (url, params, headers) values (url, params, headers) returning id $$;
create table cron.job (jobname text primary key, schedule text, command text);
create table cron.job_run_details (end_time timestamptz);
create function cron.schedule(a text, b text, c text) returns bigint language sql as $$ insert into cron.job values (a, b, c) on conflict (jobname) do update set command = excluded.command; select 1::bigint $$;
create table public.perfiles (id uuid primary key references auth.users(id) on delete cascade, nombre text);
create table public.avisos (id uuid primary key default gen_random_uuid(), usuario_id uuid not null references public.perfiles(id) on delete cascade, tipo text not null, texto text not null, enlace text, leido boolean not null default false, creado_en timestamptz not null default now());
grant usage on schema public, auth to authenticated, anon; grant select on public.avisos to authenticated;

\! sed '/^create extension/d' ../13-avisos-afuera.sql > /tmp/parte13.sql
\i /tmp/parte13.sql
\i /tmp/parte13.sql

create function public.di(n text, ok boolean) returns void language plpgsql as $$ begin if ok is not true then raise exception 'MAL: %', n; end if; raise notice 'bien: %', n; end $$;
set client_min_messages = notice;
\set ana '''aaaaaaaa-0000-0000-0000-000000000001'''
\set luis '''aaaaaaaa-0000-0000-0000-000000000002'''
insert into auth.users values (:ana, 'ana@ejemplo.com'), (:luis, 'luis@ejemplo.com');
insert into perfiles values (:ana, 'Ana'), (:luis, 'Luis');
set prueba.yo = 'aaaaaaaa-0000-0000-0000-000000000001';
\o /dev/null
set role authenticated;
select avisos_afuera_ver();
\o
select di('sin claves: nada disponible', (avisos_afuera_ver() ->> 'hay_correo')::boolean is false and (avisos_afuera_ver() ->> 'hay_telegram')::boolean is false);
do $$ begin perform avisos_guardar_claves('a', 'b', 'c'); raise exception 'MAL: pudo'; exception when insufficient_privilege then raise notice 'bien: una persona no puede tocar las claves'; end $$;
do $$ begin perform avisos_clave('convivio_resend'); raise exception 'MAL: pudo'; exception when insufficient_privilege then raise notice 'bien: una persona no puede leer las claves'; end $$;
do $$ begin perform 1 from avisos_afuera; raise exception 'MAL: pudo'; exception when insufficient_privilege then raise notice 'bien: una persona no ve lo que eligieron las demás'; end $$;
reset role;
do $$ begin perform avisos_guardar_claves('PEGÁ ACÁ', '', ''); raise exception 'MAL: aceptó'; exception when others then perform di('rechaza una clave mal pegada', sqlerrm like 'La clave de Resend%'); end $$;
select avisos_guardar_claves(' re_x ', '123:abcdefghijklmnopqrstuvwxyz0123456789', 'https://t.me/ConvivioBot');
select di('nombre del bot limpio', (select nombre from avisos_bot) = 'ConvivioBot');

-- Correo
insert into avisos (usuario_id, tipo, texto, enlace, creado_en) values (:ana, 'x', 'viejo', '/convivio/h/0', now() - interval '2 days');
set role authenticated; select avisos_afuera_correo(true); select avisos_afuera_correo(true); reset role;
select di('un solo saludo', (select count(*) from net.cola where url like '%resend%') = 1);
update avisos_afuera set correo_desde = now() - interval '1 day';
insert into avisos (usuario_id, tipo, texto, enlace, creado_en) values
 (:ana, 'x', 'Luis <b>comentó</b>', '/convivio/h/1', now() - interval '20 minutes'),
 (:ana, 'x', 'Ya sos parte', '/g/2', now() - interval '15 minutes'),
 (:ana, 'x', 'recién', '/convivio/h/3', now()),
 (:luis, 'x', 'no eligió nada', null, now() - interval '1 hour');
select avisos_enviar();
select di('junta dos avisos en un correo', (select count(*) from net.cola where url like '%resend%') = 2);
select di('escapa y enlaza bien', b ->> 'html' like '%&lt;b&gt;%' and b ->> 'html' like '%/convivio/h/1"%' and b ->> 'html' like '%convivio/g/2"%' and b ->> 'html' not like '%viejo%' and b ->> 'html' not like '%recién%' and b ->> 'subject' = 'Tenés 2 avisos en el Convivio' and b -> 'to' = '["ana@ejemplo.com"]') from (select body b from net.cola order by id desc limit 1) t;
update avisos set creado_en = now() - interval '11 minutes' where texto = 'recién';
select avisos_enviar();
select di('no manda otro antes de 3 horas', (select count(*) from net.cola where url like '%resend%') = 2);
insert into net._http_response (id, status_code, content) select max(id), 500, 'x' from net.cola;
select avisos_enviar();
select di('lo que falla queda para reintentar', (select count(*) from avisos where correo_en is null and texto in ('Luis <b>comentó</b>', 'Ya sos parte')) = 2);
update avisos_afuera set correo_ultimo = now() - interval '4 hours'; select avisos_enviar();
select di('reintenta, con lo nuevo', (select body ->> 'subject' from net.cola order by id desc limit 1) = 'Tenés 3 avisos en el Convivio');
insert into avisos_envios (canal) select 'correo' from generate_series(1, 60);
update avisos_afuera set correo_ultimo = null; insert into avisos (usuario_id, tipo, texto, creado_en) values (:ana, 'x', 'tope', now() - interval '12 minutes');
select avisos_enviar();
select di('respeta el tope diario', (select correo_en from avisos where texto = 'tope') is null);

-- Telegram
set role authenticated; select avisos_afuera_telegram() as enlace \gset
reset role;
select di('enlace del bot', :'enlace' ~ '^https://t\.me/ConvivioBot\?start=[0-9a-f]{32}$');
set role authenticated; select di('todavía sin conectar', (avisos_afuera_ver() ->> 'telegram')::boolean is false); reset role;
select di('pregunta al bot una vez', (select count(*) from net.cola where url like '%getUpdates') = 1);
insert into net._http_response (id, status_code, content) select max(id), 200,
  '{"ok":true,"result":[{"update_id":7,"message":{"text":"hola","chat":{"id":5,"type":"private"}}},{"update_id":8,"message":{"text":"/start 00000000000000000000000000000000","chat":{"id":6,"type":"private"}}},{"update_id":9,"message":{"text":"/start ' || split_part(:'enlace', '=', 2) || '","chat":{"id":99,"type":"private"}}},{"update_id":10,"my_chat_member":{}}]}' from net.cola where url like '%getUpdates';
set role authenticated; select di('queda conectado', (avisos_afuera_ver() ->> 'telegram')::boolean); reset role;
select di('chat correcto y sigue desde 11', (select tg_chat from avisos_afuera where usuario_id = :ana) = 99 and (select desde from avisos_bot) = 11);
select di('confirma en Telegram', (select body ->> 'chat_id' from net.cola order by id desc limit 1) = '99');
select avisos_enviar();
select di('sin códigos pendientes no pregunta más', (select count(*) from net.cola where url like '%getUpdates') = 1);
update avisos_afuera set tg_desde = now() - interval '5 minutes';
insert into avisos (usuario_id, tipo, texto, enlace, creado_en) values (:ana, 'x', 'Luis te respondió', '/convivio/h/4', now() - interval '2 minutes');
select avisos_enviar(); select avisos_enviar();
select di('manda el aviso una sola vez, con su enlace', (select count(*) from net.cola where body ->> 'text' = 'Luis te respondió') = 1 and (select body #>> '{reply_markup,inline_keyboard,0,0,url}' from net.cola order by id desc limit 1) = 'https://laboratoriodelpoeta.com/convivio/h/4');
insert into net._http_response (id, status_code, content) select max(id), 403, 'blocked' from net.cola;
select avisos_enviar();
select di('si frena el bot, se desconecta', (select tg_chat from avisos_afuera where usuario_id = :ana) is null);
set role authenticated; select avisos_afuera_correo(false); select di('se apaga el correo', (avisos_afuera_ver() ->> 'correo')::boolean is false); reset role;
