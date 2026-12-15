import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { __sappPrisma?: PrismaClient };

export const prisma = g.__sappPrisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.__sappPrisma = prisma;
