import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini Citas GraphQL",
  description: "Práctica de Next.js + GraphQL + Prisma",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-white text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-50">
        <nav className="border-b border-zinc-200 bg-zinc-50 px-6 py-3 dark:border-zinc-800 dark:bg-zinc-900">
          <ul className="mx-auto flex max-w-3xl items-center gap-4 text-sm">
            <li>
              <Link href="/" className="font-semibold">
                Mini Citas
              </Link>
            </li>
            <li>
              <Link href="/usuarios">Usuarios</Link>
            </li>
            <li>
              <Link href="/citas">Citas</Link>
            </li>
            <li className="ml-auto">
              <Link href="/api/graphql">GraphiQL</Link>
            </li>
          </ul>
        </nav>
        {children}
      </body>
    </html>
  );
}
