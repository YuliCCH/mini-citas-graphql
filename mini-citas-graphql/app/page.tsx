import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 p-8">
      <header>
        <h1 className="text-3xl font-bold">Mini Citas GraphQL</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Demostración de una API GraphQL con Next.js, Prisma y SQLite.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/usuarios"
          className="rounded-lg border border-zinc-200 p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold">Usuarios</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Listar y crear usuarios.
          </p>
        </Link>

        <Link
          href="/citas"
          className="rounded-lg border border-zinc-200 p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold">Citas</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Filtrar, crear y cambiar el estado de citas.
          </p>
        </Link>

        <Link
          href="/api/graphql"
          className="rounded-lg border border-zinc-200 p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
        >
          <h2 className="text-lg font-semibold">GraphiQL</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Explorar la API en el navegador.
          </p>
        </Link>
      </section>
    </main>
  );
}
