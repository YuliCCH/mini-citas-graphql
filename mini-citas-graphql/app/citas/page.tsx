"use client";

import { useCallback, useEffect, useState } from "react";
import { gqlFetch } from "@/lib/graphql-client";

type Cita = {
  id: string;
  fecha: string;
  motivo: string;
  estado: string;
  usuario: {
    id: string;
    nombre: string;
  };
};

type UsuarioMin = {
  id: string;
  nombre: string;
};

const ESTADOS = ["PENDIENTE", "CONFIRMADA", "CANCELADA"] as const;

const QUERY_CITAS = /* GraphQL */ `
  query {
    citas {
      id
      fecha
      motivo
      estado
      usuario {
        id
        nombre
      }
    }
  }
`;

const QUERY_CITAS_POR_ESTADO = /* GraphQL */ `
  query ($estado: String!) {
    citasPorEstado(estado: $estado) {
      id
      fecha
      motivo
      estado
      usuario {
        id
        nombre
      }
    }
  }
`;

const QUERY_USUARIOS_MIN = /* GraphQL */ `
  query {
    usuarios {
      id
      nombre
    }
  }
`;

const MUTATION_CREAR_CITA = /* GraphQL */ `
  mutation ($usuarioId: ID!, $fecha: String!, $motivo: String!) {
    crearCita(usuarioId: $usuarioId, fecha: $fecha, motivo: $motivo) {
      id
    }
  }
`;

const MUTATION_CAMBIAR_ESTADO = /* GraphQL */ `
  mutation ($id: ID!, $estado: String!) {
    cambiarEstadoCita(id: $id, estado: $estado) {
      id
      estado
    }
  }
`;

export default function CitasPage() {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioMin[]>([]);
  const [filtro, setFiltro] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [usuarioId, setUsuarioId] = useState("");
  const [fecha, setFecha] = useState("");
  const [motivo, setMotivo] = useState("");
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const citasPromise = filtro
        ? gqlFetch<{ citasPorEstado: Cita[] }>(QUERY_CITAS_POR_ESTADO, {
            estado: filtro,
          }).then((data) => data.citasPorEstado)
        : gqlFetch<{ citas: Cita[] }>(QUERY_CITAS).then((data) => data.citas);

      const usuariosPromise = gqlFetch<{ usuarios: UsuarioMin[] }>(
        QUERY_USUARIOS_MIN
      ).then((data) => data.usuarios);

      const [citasData, usuariosData] = await Promise.all([
        citasPromise,
        usuariosPromise,
      ]);

      setCitas(citasData);
      setUsuarios(usuariosData);

      if (!usuarioId && usuariosData.length > 0) {
        setUsuarioId(usuariosData[0].id);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [filtro, usuarioId]);

  useEffect(() => {
    async function iniciar() {
      await cargar();
    }

    iniciar();
  }, [cargar]);

  async function crearCita(e: React.FormEvent) {
    e.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const iso = new Date(fecha).toISOString();

      await gqlFetch(MUTATION_CREAR_CITA, {
        usuarioId,
        fecha: iso,
        motivo,
      });

      setMotivo("");
      setFecha("");

      await cargar();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function cambiarEstado(id: string, estado: string) {
    setError(null);

    try {
      await gqlFetch(MUTATION_CAMBIAR_ESTADO, {
        id,
        estado,
      });

      await cargar();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-8">
      <header>
        <h1 className="text-2xl font-bold">Citas</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Gestión de citas con filtros por estado.
        </p>
      </header>

      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold">Nueva cita</h2>

        <form onSubmit={crearCita} className="mt-3 grid gap-3 sm:grid-cols-2">
          <select
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            value={usuarioId}
            onChange={(e) => setUsuarioId(e.target.value)}
            required
          >
            <option value="" disabled>
              Seleccione usuario...
            </option>

            {usuarios.map((u) => (
              <option key={u.id} value={u.id}>
                {u.nombre}
              </option>
            ))}
          </select>

          <input
            type="datetime-local"
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            required
          />

          <input
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700"
            placeholder="Motivo"
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={saving || !usuarioId}
            className="rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 sm:col-span-2 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {saving ? "Guardando..." : "Crear cita"}
          </button>
        </form>
      </section>

      <section className="flex items-center gap-3">
        <label className="text-sm">Filtrar por estado:</label>

        <select
          className="rounded border border-zinc-300 bg-transparent px-3 py-1 text-sm dark:border-zinc-700"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        >
          <option value="">Todos</option>

          {ESTADOS.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <p className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <section className="flex flex-col gap-3">
        {loading && <p className="text-sm text-zinc-500">Cargando...</p>}

        {!loading && citas.length === 0 && (
          <p className="text-sm text-zinc-500">No hay citas para mostrar.</p>
        )}

        {citas.map((c) => (
          <article
            key={c.id}
            className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <header className="flex items-baseline justify-between">
              <h3 className="text-base font-semibold">{c.motivo}</h3>
              <span className="text-xs text-zinc-500">#{c.id}</span>
            </header>

            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {new Date(Number(c.fecha)).toLocaleString()} · {c.usuario.nombre}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs">Estado:</span>

              <select
                value={c.estado}
                onChange={(e) => cambiarEstado(c.id, e.target.value)}
                className="rounded border border-zinc-300 bg-transparent px-2 py-1 text-xs dark:border-zinc-700"
              >
                {ESTADOS.map((estado) => (
                  <option key={estado} value={estado}>
                    {estado}
                  </option>
                ))}
              </select>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}