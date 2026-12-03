import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Logo resmi ZARS (versi teks putih untuk latar gelap). Rasio asli 758×259. */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link href={href} aria-label="zars.my.id" className={cn("inline-flex shrink-0 items-center", className)}>
      <Image src="/brand/logo-putih.png" alt="ZARS" width={758} height={259} priority className="h-8 w-auto sm:h-9" />
    </Link>
  );
}
