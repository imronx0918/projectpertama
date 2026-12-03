import { PageHeader } from "@/components/admin/PageHeader";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = { title: "Tambah Produk" };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="Tambah Produk" description="Isi detail, harga, dan berkas/brief, lalu simpan." />
      <ProductForm />
    </>
  );
}
