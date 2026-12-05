import { ExternalLink, Package, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteProduct, toggleProductActive } from "@/app/admin/_actions/products";
import { ActionButton } from "@/components/admin/ActionButton";
import { FeaturedToggle } from "@/components/admin/FeaturedToggle";
import { PageHeader } from "@/components/admin/PageHeader";
import type { ProductCategory } from "@/lib/constants";
import { dict, formatRupiah } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Produk" };

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { items: { where: { order: { status: "PAID" } } } } } },
  });

  return (
    <>
      <PageHeader
        title="Produk & Jasa"
        description="Produk digital (unduh setelah bayar) dan paket jasa (pembeli mengisi brief)."
        actions={
          <Link href="/admin/products/new" className="admin-btn-primary">
            <Plus size={16} /> Tambah Produk
          </Link>
        }
      />
      {products.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-3 p-12 text-center">
          <Package size={32} className="text-slate-300" />
          <p className="font-medium">Belum ada produk.</p>
          <Link href="/admin/products/new" className="admin-btn-primary mt-2">
            <Plus size={16} /> Tambah Produk Pertama
          </Link>
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Produk</th>
                <th className="px-4 py-3 font-medium">Kategori · Jenis</th>
                <th className="px-4 py-3 font-medium">Harga</th>
                <th className="px-4 py-3 font-medium">Terjual</th>
                <th className="px-4 py-3 font-medium">Aktif</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{p.title}</p>
                    <p className="font-mono text-xs text-slate-400">/shop/{p.slug}</p>
                    {p.type === "DIGITAL" && !p.filePath && <p className="text-xs text-red-600">Belum ada berkas unduhan</p>}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    <span className="font-medium text-slate-700">{dict.id.shop.categories[p.category as ProductCategory] ?? p.category}</span>
                    <span className="block text-xs">{p.type === "DIGITAL" ? "Unduhan digital" : p.type === "INVITATION" ? "Undangan swalayan" : `Jasa · ${p.deliveryDays ?? "-"} hari`}</span>
                  </td>
                  <td className="px-4 py-3 font-medium">{formatRupiah(p.price)}</td>
                  <td className="px-4 py-3 text-slate-600">{p._count.items}</td>
                  <td className="px-4 py-3">
                    <FeaturedToggle id={p.id} featured={p.isActive} action={toggleProductActive} label="Aktifkan produk" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <a href={`/shop/${p.slug}`} target="_blank" rel="noopener noreferrer" title="Lihat" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                        <ExternalLink size={15} />
                      </a>
                      <Link href={`/admin/products/${p.id}/edit`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                        <Pencil size={15} />
                      </Link>
                      <ActionButton action={deleteProduct.bind(null, p.id)} confirm={`Hapus produk "${p.title}"?`} title="Hapus" className="admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50">
                        <Trash2 size={15} />
                      </ActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
