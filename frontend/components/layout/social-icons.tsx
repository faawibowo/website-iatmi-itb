import { Mail } from "lucide-react";
import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

// lucide-react v1 dropped brand/logo icons, so social glyphs are inlined
// here as minimal SVGs instead of pulling in a separate icon package.
// Shared between the public navbar's utility bar/mobile drawer and the
// footer so the social link list only lives in one place.
export function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function LinkedinIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.5 8.25h4V23h-4V8.25zM8.5 8.25h3.83v2.01h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.14V23h-4v-6.87c0-1.64-.03-3.75-2.29-3.75-2.29 0-2.64 1.79-2.64 3.63V23H8.5V8.25z" />
    </svg>
  );
}

function YoutubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 8.5a3.5 3.5 0 0 1 3.5-3.5h13A3.5 3.5 0 0 1 22 8.5v7A3.5 3.5 0 0 1 18.5 19h-13A3.5 3.5 0 0 1 2 15.5v-7Z" />
      <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export const socials = [
  { href: "https://instagram.com", label: "Instagram", icon: InstagramIcon },
  { href: "https://linkedin.com", label: "LinkedIn", icon: LinkedinIcon },
  { href: "https://youtube.com", label: "YouTube", icon: YoutubeIcon },
  { href: "mailto:contact@iatmi-sm-itb.org", label: "Email", icon: Mail },
];

const variantClasses = {
  // Translucent chip on a navy background — the footer/hero-banner social
  // treatment CLAUDE.md section 6 describes.
  pill: "flex h-9 w-9 items-center justify-center rounded-full bg-primary-foreground/10 text-primary-foreground transition-colors hover:bg-secondary hover:text-secondary-foreground",
  // Same pill shape, but for light backgrounds (e.g. the mobile nav drawer)
  // where `pill`'s white-on-translucent-white text would be invisible.
  "pill-light":
    "flex h-9 w-9 items-center justify-center rounded-full bg-muted text-neutral-dark transition-colors hover:bg-primary hover:text-primary-foreground",
  // Just the glyph, sized/colored via `iconClassName` — for tight spots
  // like the navbar's utility bar.
  bare: "",
} as const;

export function SocialIcons({
  variant = "pill",
  className,
  iconClassName,
}: {
  variant?: keyof typeof variantClasses;
  className?: string;
  iconClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {socials.map((social) => (
        <a
          key={social.label}
          href={social.href}
          target="_blank"
          rel="noreferrer"
          aria-label={social.label}
          className={variantClasses[variant]}
        >
          <social.icon className={cn("h-4 w-4", iconClassName)} />
        </a>
      ))}
    </div>
  );
}
