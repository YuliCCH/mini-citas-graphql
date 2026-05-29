"use client";

import { useCallback, useEffect, useState } from "react";
import { gqlFetch } from "@/lib/graphql-client";

type Cita = {
  id: string;
  fecha: string;
  motivo: string;
  estado: string;
};

type Usuario = {
  id: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  citas: Cita[];
};

const QUERY_USUARIOS =  `
  query {
    usuarios {
      id
      nombre
      correo
      telefono
      citas {
        id
        fecha
        motivo
        estado
      }
    }
  }
`;

const MUTATION_CREAR_USUARIO = /* GraphQL */ `
  mutation ($nombre: String!, $correo: String!, $telefono: String) {
    crearUsuario(nombre: $nombre, correo: $correo, telefono: $telefono) {
      id
      nombre
      correo
      telefono
    }
  }
`;

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [saving, setSaving] = useState(false);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data =
        await gqlFetch<{ usuarios: Usuario[] }>(
          QUERY_USUARIOS
        );

      setUsuarios(data.usuarios);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);


useEffect(() => {
  async function iniciar() {
    await cargar();
  }

  iniciar();
}, [cargar]);


  async function crearUsuario(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setSaving(true);
    setError(null);

    try {
      await gqlFetch(
        MUTATION_CREAR_USUARIO,
        {
          nombre,
          correo,
          telefono: telefono || null,
        }
      );

      setNombre("");
      setCorreo("");
      setTelefono("");

      await cargar();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 p-8">
      <header>
        <h1 className="text-2xl font-bold">
          Usuarios
        </h1>

        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Listado de usuarios con sus citas.
        </p>
      </header>

      <section className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold">
          Nuevo usuario
        </h2>

        <form
          onSubmit={crearUsuario}
          className="mt-3 grid gap-3 sm:grid-cols-2"
        >
          <input
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            placeholder="Nombre"
            value={nombre}
            onChange={(e) =>
              setNombre(e.target.value)
            }
            required
          />

          <input
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm dark:border-zinc-700"
            placeholder="Correo"
            type="email"
            value={correo}
            onChange={(e) =>
              setCorreo(e.target.value)
            }
            required
          />

          <input
            className="rounded border border-zinc-300 bg-transparent px-3 py-2 text-sm sm:col-span-2 dark:border-zinc-700"
            placeholder="Teléfono"
            value={telefono}
            onChange={(e) =>
              setTelefono(e.target.value)
            }
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded bg-zinc-900 px-4 py-2 text-sm text-white disabled:opacity-50 sm:col-span-2 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {saving
              ? "Guardando..."
              : "Crear usuario"}
          </button>
        </form>
      </section>

      {error && (
        <p className="rounded border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <section className="flex flex-col gap-3">
        {loading && (
          <p className="text-sm text-zinc-500">
            Cargando...
          </p>
        )}

        {!loading &&
          usuarios.length === 0 && (
            <p className="text-sm text-zinc-500">
              No hay usuarios registrados.
            </p>
          )}

        {usuarios.map((u) => (
          <article
            key={u.id}
            className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <header className="flex items-baseline justify-between">
              <h3 className="text-lg font-semibold">
                {u.nombre}
              </h3>

              <span className="text-xs text-zinc-500">
                #{u.id}
              </span>
            </header>

            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {u.correo}

              {u.telefono
                ? ` · ${u.telefono}`
                : ""}
            </p>

            <div className="mt-3">
              <h4 className="text-sm font-medium">
                Citas ({u.citas.length})
              </h4>

              {u.citas.length === 0 ? (
                <p className="mt-1 text-xs text-zinc-500">
                  Sin citas.
                </p>
              ) : (
                <ul className="mt-1 flex flex-col gap-1 text-sm">
                  {u.citas.map((c) => (
                    <li
                      key={c.id}
                      className="flex flex-wrap items-center gap-2"
                    >
                      <span className="font-mono text-xs text-zinc-500">
                        {new Date(
                          Number(c.fecha)
                        ).toLocaleString()}
                      </span>

                      <span>{c.motivo}</span>

                      <span className="rounded bg-zinc-100 px-2 py-0.5 text-xs dark:bg-zinc-800">
                        {c.estado}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}