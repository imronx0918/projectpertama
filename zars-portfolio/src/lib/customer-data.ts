// Operasi DB akun pembeli (tanpa cookies → bisa diuji langsung).
import type { GoogleProfile } from "./google-oauth";
import { prisma } from "./prisma";

export function upsertCustomer(p: GoogleProfile) {
  const data = { email: p.email, name: p.name, picture: p.picture, lastLoginAt: new Date() };
  return prisma.customer.upsert({ where: { googleSub: p.sub }, create: { googleSub: p.sub, ...data }, update: data });
}

/** Pesanan tamu dengan email sama (email Google sudah terverifikasi) otomatis masuk ke akun. */
export async function claimByEmail(customerId: string, email: string) {
  return prisma.$executeRaw`UPDATE "Order" SET "customerId" = ${customerId} WHERE "customerId" IS NULL AND lower(trim("buyerEmail")) = ${email.toLowerCase()}`;
}

/** Pemegang link pesanan (token sudah diverifikasi pemanggil) menyimpan pesanan ke akunnya; tidak merebut milik akun lain. */
export async function claimOrder(orderId: string, customerId: string) {
  const r = await prisma.order.updateMany({ where: { id: orderId, customerId: null }, data: { customerId } });
  return r.count === 1;
}

export function customerOrders(customerId: string, take?: number) {
  return prisma.order.findMany({ where: { customerId }, orderBy: { createdAt: "desc" }, take, include: { items: { select: { id: true, title: true, type: true } } } });
}

export async function deleteCustomer(id: string) {
  await prisma.customer.delete({ where: { id } }).catch(() => null); // pesanan tetap ada (customerId → null)
}
