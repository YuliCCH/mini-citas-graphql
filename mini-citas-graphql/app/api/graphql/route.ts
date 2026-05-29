import { createSchema, createYoga } from "graphql-yoga";
import { prisma } from "@/lib/prisma";

const schema = createSchema({
  typeDefs: /* GraphQL */ `
    type Usuario {
      id: ID!
      nombre: String!
      correo: String!
      telefono: String
      citas: [Cita!]!
    }

    type Cita {
      id: ID!
      fecha: String!
      motivo: String!
      estado: String!
      usuario: Usuario!
    }

    type Query {
      usuarios: [Usuario!]!
      usuario(id: ID!): Usuario
      citas: [Cita!]!
      citasPorEstado(estado: String!): [Cita!]!
      citasPorUsuario(usuarioId: ID!): [Cita!]!
    }

    type Mutation {
      crearUsuario(
        nombre: String!
        correo: String!
        telefono: String
      ): Usuario!

      crearCita(
        usuarioId: ID!
        fecha: String!
        motivo: String!
      ): Cita!

      cambiarEstadoCita(
        id: ID!
        estado: String!
      ): Cita!
    }
  `,

  resolvers: {
    Query: {
      usuarios: () =>
        prisma.usuario.findMany({
          include: { citas: true },
        }),

      usuario: (_parent, args: { id: string }) =>
        prisma.usuario.findUnique({
          where: { id: Number(args.id) },
          include: { citas: true },
        }),

      citas: () =>
        prisma.cita.findMany({
          include: { usuario: true },
          orderBy: { fecha: "asc" },
        }),

      citasPorEstado: (
        _parent,
        args: { estado: string }
      ) =>
        prisma.cita.findMany({
          where: { estado: args.estado },
          include: { usuario: true },
          orderBy: { fecha: "asc" },
        }),

      citasPorUsuario: (
        _parent,
        args: { usuarioId: string }
      ) =>
        prisma.cita.findMany({
          where: {
            usuarioId: Number(args.usuarioId),
          },
          include: { usuario: true },
          orderBy: { fecha: "asc" },
        }),
    },

    Usuario: {
      citas: (parent: { id: number }) =>
        prisma.cita.findMany({
          where: { usuarioId: parent.id },
        }),
    },

    Cita: {
      usuario: (parent: { usuarioId: number }) =>
        prisma.usuario.findUnique({
          where: { id: parent.usuarioId },
        }),
    },

    Mutation: {
      crearUsuario: (
        _parent,
        args: {
          nombre: string;
          correo: string;
          telefono?: string;
        }
      ) =>
        prisma.usuario.create({
          data: {
            nombre: args.nombre,
            correo: args.correo,
            telefono: args.telefono,
          },
        }),

      crearCita: (
        _parent,
        args: {
          usuarioId: string;
          fecha: string;
          motivo: string;
        }
      ) =>
        prisma.cita.create({
          data: {
            usuarioId: Number(args.usuarioId),
            fecha: new Date(args.fecha),
            motivo: args.motivo,
          },
          include: { usuario: true },
        }),

      cambiarEstadoCita: (
        _parent,
        args: {
          id: string;
          estado: string;
        }
      ) =>
        prisma.cita.update({
          where: { id: Number(args.id) },
          data: { estado: args.estado },
          include: { usuario: true },
        }),
    },
  },
});

const yoga = createYoga({
  schema,
  graphqlEndpoint: "/api/graphql",
  fetchAPI: { Response },
});

export { yoga as GET, yoga as POST };
