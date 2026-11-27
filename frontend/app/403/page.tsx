import Image from "next/image";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-light px-4 text-center">
      <Image
        src="/logo/logo-full-color.jpeg"
        alt="Logo IATMI SM ITB"
        width={64}
        height={64}
        className="h-16 w-16 rounded-full object-cover"
      />
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-danger/10 text-danger">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <div className="space-y-2">
        <h1 className="font-display text-4xl italic text-neutral-dark">
          403
        </h1>
        <p className="text-lg font-medium text-neutral-dark">
          Akses ditolak
        </p>
        <p className="max-w-sm text-sm text-muted-foreground">
          Kamu tidak memiliki izin untuk mengakses halaman ini. Hubungi admin
          jika menurutmu ini adalah kekeliruan.
        </p>
      </div>
      <div className="flex gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard">Ke Dashboard</Link>
        </Button>
        <Button asChild>
          <Link href="/">Kembali ke Home</Link>
        </Button>
      </div>
    </div>
  );
}
