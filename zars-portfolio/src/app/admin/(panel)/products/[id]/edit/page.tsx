import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { parseJsonList } from "@/lib/json-list";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Edit Produk" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await prisma.product.findUnique({ where: { id } });
  if (!p) notFound();
  return (
    <>
      <PageHeader title="Edit Produk" description={p.title} />
      <ProductForm product={{ ...p, gallery: parseJsonList(p.gallery) }} />
    </>
  );
}
