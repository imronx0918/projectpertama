"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { getCustomer, cookieOpts } from "@/lib/customer";
import { claimOrder, deleteCustomer } from "@/lib/customer-data";
import { CUSTOMER_COOKIE } from "@/lib/customer-session";
import { verifyOrderAccess } from "@/lib/orders";

/** Pemegang link pesanan yang sedang masuk menyimpan pesanan itu ke akunnya. */
export async function saveOrderToAccount(code: string, token: string): Promise<{ ok: boolean }> {
  const [customer, order] = await Promise.all([getCustomer(), verifyOrderAccess(code, token)]);
  if (!customer || !order) return { ok: false };
  const ok = await claimOrder(order.id, customer.id);
  revalidatePath(`/order/${code}`);
  return { ok };
}

export async function deleteMyAccount(): Promise<void> {
  const c = await getCustomer();
  if (c) await deleteCustomer(c.id);
  (await cookies()).set(CUSTOMER_COOKIE, "", { ...cookieOpts(), maxAge: 0 });
}
