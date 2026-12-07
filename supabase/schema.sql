-- =====================================================================
--  Sistema de convocatorias del club - Base de datos (Supabase)
--  Pegar TODO este archivo en: Supabase > SQL Editor > New query > Run
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- Tablas ----------

-- Correos de las personas que pueden entrar al panel
create table if not exists admins (
  email text primary key check (email = lower(email))  -- siempre en minúsculas
);

create table if not exists jugadores (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null,
  categoria  text,                       -- igual que en config.js, ej: Sub 9, Sub 13
  apoderado  text,
  telefono   text,                       -- ej: +56 9 1234 5678
  activo     boolean not null default true,
  creado     timestamptz not null default now()
);

create table if not exists convocatorias (
  id            uuid primary key default gen_random_uuid(),
  titulo        text not null,
  tipo          text not null default 'Competencia',
  fecha         timestamptz,
  lugar         text,
  descripcion   text,
  categoria     text,                    -- null = todas las categorías
  monto         integer,                 -- cuota en CLP; null = sin cuota
  fecha_limite  timestamptz,             -- plazo para confirmar
  abierta       boolean not null default true,
  creado        timestamptz not null default now()
);

create table if not exists respuestas (
  convocatoria_id  uuid not null references convocatorias(id) on delete cascade,
  jugador_id       uuid not null references jugadores(id) on delete cascade,
  asiste           boolean not null,
  comentario       text,
  pago_informado   boolean not null default false,  -- el apoderado dice que pagó
  pago_confirmado  boolean not null default false,  -- el tesorero lo verificó
  actualizado      timestamptz not null default now(),
  primary key (convocatoria_id, jugador_id)
);

-- ---------- Seguridad ----------

create or replace function es_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

alter table admins        enable row level security;
alter table jugadores     enable row level security;
alter table convocatorias enable row level security;
alter table respuestas    enable row level security;

drop policy if exists "admin lee admins"      on admins;
drop policy if exists "admin jugadores"       on jugadores;
drop policy if exists "admin convocatorias"   on convocatorias;
drop policy if exists "admin respuestas"      on respuestas;
drop policy if exists "publico convocatorias" on convocatorias;

create policy "admin lee admins"    on admins        for select to authenticated using (es_admin());
create policy "admin jugadores"     on jugadores     for all    to authenticated using (es_admin()) with check (es_admin());
create policy "admin convocatorias" on convocatorias for all    to authenticated using (es_admin()) with check (es_admin());
create policy "admin respuestas"    on respuestas    for all    to authenticated using (es_admin()) with check (es_admin());

-- Cualquiera con el link puede VER las convocatorias (no tienen datos privados)
create policy "publico convocatorias" on convocatorias for select to anon, authenticated using (true);

-- Los apoderados NO leen la tabla de jugadores (tiene teléfonos).
-- Solo pueden usar estas dos funciones:

-- 1) Lista de jugadores convocados (solo nombre y si ya respondió)
create or replace function jugadores_convocados(p_conv uuid)
returns table (id uuid, nombre text, respondio boolean)
language sql stable security definer set search_path = public as $$
  select j.id, j.nombre, (r.jugador_id is not null)
  from convocatorias c
  join jugadores j on j.activo and (c.categoria is null or j.categoria = c.categoria)
  left join respuestas r on r.convocatoria_id = c.id and r.jugador_id = j.id
  where c.id = p_conv
  order by j.nombre;
$$;

-- 2) Guardar o cambiar la respuesta
create or replace function responder(
  p_conv uuid, p_jugador uuid, p_asiste boolean,
  p_comentario text default null, p_pago boolean default false
) returns void
language plpgsql security definer set search_path = public as $$
declare c convocatorias;
begin
  select * into c from convocatorias where id = p_conv;
  if not found then raise exception 'La convocatoria no existe'; end if;
  if not c.abierta then raise exception 'La convocatoria ya está cerrada'; end if;
  if c.fecha_limite is not null and now() > c.fecha_limite then
    raise exception 'El plazo para confirmar ya venció';
  end if;
  if not exists (
    select 1 from jugadores j
    where j.id = p_jugador and j.activo
      and (c.categoria is null or j.categoria = c.categoria)
  ) then
    raise exception 'Este jugador no está en esta convocatoria';
  end if;

  insert into respuestas (convocatoria_id, jugador_id, asiste, comentario, pago_informado, actualizado)
  values (p_conv, p_jugador, p_asiste, left(nullif(trim(p_comentario), ''), 300), coalesce(p_pago, false), now())
  on conflict (convocatoria_id, jugador_id) do update
    set asiste = excluded.asiste,
        comentario = excluded.comentario,
        -- si ya había informado el pago, no se pierde al cambiar la respuesta
        pago_informado = respuestas.pago_informado or excluded.pago_informado,
        actualizado = now();
end;
$$;

revoke all on function jugadores_convocados(uuid) from public;
revoke all on function responder(uuid, uuid, boolean, text, boolean) from public;
grant execute on function jugadores_convocados(uuid) to anon, authenticated;
grant execute on function responder(uuid, uuid, boolean, text, boolean) to anon, authenticated;

-- ---------- Primer administrador ----------
-- Cambia este correo por el del entrenador o encargado (puedes agregar varios):
insert into admins (email) values (lower('entrenador@ejemplo.cl')) on conflict do nothing;
