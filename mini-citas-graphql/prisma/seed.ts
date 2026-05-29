import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  await prisma.cita.deleteMany();
  await prisma.usuario.deleteMany();

  const ana = await prisma.usuario.create({
    data: {
      nombre: "Ana Rodríguez",
      correo: "ana@demo.com",
      telefono: "8888-1111",
      citas: {
        create: [
          {
            fecha: new Date("2026-06-01T09:00:00"),
            motivo: "Consulta inicial",
            estado: "PENDIENTE",
          },
          {
            fecha: new Date("2026-06-10T14:00:00"),
            motivo: "Seguimiento",
            estado: "CONFIRMADA",
          },
        ],
      },
    },
  });

  await prisma.usuario.create({
    data: {
      nombre: "Carlos Mora",
      correo: "carlos@demo.com",
      telefono: "8888-2222",
      citas: {
        create: [
          {
            fecha: new Date("2026-06-03T10:30:00"),
            motivo: "Revisión general",
            estado: "CANCELADA",
          },
        ],
      },
    },
  });

  await prisma.cita.create({
    data: {
      fecha: new Date("2026-06-15T08:00:00"),
      motivo: "Control mensual",
      estado: "PENDIENTE",
      usuarioId: ana.id,
    },
  });
}

main().finally(async () => {
  await prisma.$disconnect();
});