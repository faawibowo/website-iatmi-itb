import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SocialIcons } from "@/components/layout/social-icons";

const navigasiLinks = [
  { href: "/", label: "Home" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/artikel", label: "Artikel" },
  { href: "/login", label: "Login Anggota" },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-border bg-primary text-primary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <Image
              src="/logo/logo-full-color.jpeg"
              alt="Logo IATMI SM ITB"
              width={36}
              height={36}
              className="h-9 w-9 rounded-full object-cover"
            />
            <span className="font-display text-base italic">
              IATMI SM ITB
            </span>
          </div>
          <p className="max-w-xs text-sm text-primary-foreground/70">
            Ikatan Ahli Teknik Perminyakan Indonesia — Seksi Mahasiswa
            Institut Teknologi Bandung. Menghubungkan mahasiswa Teknik
            Perminyakan dengan industri energi.
          </p>
          <SocialIcons className="pt-1" />
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-foreground/60">
            Navigasi
          </p>
          <ul className="space-y-2 text-sm">
            {navigasiLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-primary-foreground/80 transition-colors hover:text-secondary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-foreground/60">
            Kontak
          </p>
          <ul className="space-y-2.5 text-sm text-primary-foreground/80">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0" />
              <a
                href="mailto:contact@iatmi-sm-itb.org"
                className="transition-colors hover:text-secondary"
              >
                contact@iatmi-sm-itb.org
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0" />
              <span>@iatmismitb (Instagram DM)</span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Teknik Perminyakan ITB, Jl. Ganesa No. 10, Bandung
              </span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10">
        <div className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-2 px-4 py-4 text-center text-xs text-primary-foreground/60 sm:flex-row sm:justify-between sm:text-left">
          <span>© {new Date().getFullYear()} IATMI SM ITB. All rights reserved.</span>
          <span>Dibangun dengan bangga oleh anggota IATMI SM ITB.</span>
        </div>
      </div>
    </footer>
  );
}
