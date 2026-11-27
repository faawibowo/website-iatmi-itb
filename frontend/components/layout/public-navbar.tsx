"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Mail, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SocialIcons } from "@/components/layout/social-icons";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/artikel", label: "Artikel" },
];

function isActive(pathname: string | null, href: string) {
  if (href === "/") return pathname === "/";
  return pathname?.startsWith(href) ?? false;
}

export function PublicNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* Slim utility bar — contact + social, desktop only */}
      <div className="hidden bg-primary text-primary-foreground md:block">
        <div className="mx-auto flex h-8 max-w-6xl items-center justify-between px-4 text-xs sm:px-6">
          <a
            href="mailto:contact@iatmi-sm-itb.org"
            className="flex items-center gap-1.5 text-primary-foreground/80 transition-colors hover:text-secondary"
          >
            <Mail className="h-3.5 w-3.5" />
            contact@iatmi-sm-itb.org
          </a>
          <SocialIcons
            className="gap-3"
            iconClassName="h-3.5 w-3.5 text-primary-foreground/80 transition-colors hover:text-secondary"
            variant="bare"
          />
        </div>
      </div>

      <div
        className={cn(
          "border-b backdrop-blur transition-all duration-300 supports-[backdrop-filter]:bg-background/80",
          scrolled
            ? "border-border bg-background/95 shadow-sm"
            : "border-transparent bg-background/70"
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/logo/logo-full-color.jpeg"
              alt="Logo IATMI SM ITB"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover"
              priority
            />
            <span className="hidden font-display text-lg italic text-primary sm:inline">
              IATMI SM ITB
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-md px-3 py-2 text-sm font-medium transition-colors hover:text-primary",
                    active ? "text-primary" : "text-neutral-dark/80"
                  )}
                >
                  {link.label}
                  {active ? (
                    <span className="absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-secondary" />
                  ) : null}
                </Link>
              );
            })}
            <Button
              asChild
              size="sm"
              className="ml-3 bg-gradient-to-r from-gradient-from via-gradient-via to-gradient-to text-white shadow-sm hover:opacity-90"
            >
              <Link href="/login">Login</Link>
            </Button>
          </nav>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center justify-center rounded-md p-2 text-neutral-dark md:hidden"
                aria-label="Buka menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="flex w-4/5 flex-col sm:max-w-xs">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2.5 text-left">
                  <Image
                    src="/logo/logo-full-color.jpeg"
                    alt="Logo IATMI SM ITB"
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <span className="font-display text-base italic text-primary">
                    IATMI SM ITB
                  </span>
                </SheetTitle>
              </SheetHeader>

              <nav className="mt-4 flex flex-col gap-1">
                {navLinks.map((link) => {
                  const active = isActive(pathname, link.href);
                  return (
                    <SheetClose asChild key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-neutral-dark/80 hover:bg-muted hover:text-primary"
                        )}
                      >
                        {link.label}
                      </Link>
                    </SheetClose>
                  );
                })}
                <SheetClose asChild>
                  <Button
                    asChild
                    size="sm"
                    className="mt-2 w-full bg-gradient-to-r from-gradient-from via-gradient-via to-gradient-to text-white"
                  >
                    <Link href="/login">Login</Link>
                  </Button>
                </SheetClose>
              </nav>

              <div className="my-4 border-t border-border" />

              <div className="mt-auto space-y-3 pb-2">
                <a
                  href="mailto:contact@iatmi-sm-itb.org"
                  className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                >
                  <Mail className="h-4 w-4" />
                  contact@iatmi-sm-itb.org
                </a>
                <SocialIcons variant="pill-light" />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
