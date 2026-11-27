"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Link2 } from "lucide-react";
import type { SVGProps } from "react";
import { Button } from "@/components/ui/button";

// lucide-react has no WhatsApp glyph (brand icons were dropped), so it's
// inlined here as a minimal SVG — same approach as the social icons in
// components/layout/public-footer.tsx.
function WhatsappIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.48 1.33 5L2 22l5.2-1.36a9.94 9.94 0 0 0 4.84 1.23h.01c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm0 18.2h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.09.81.82-3-.2-.31a8.22 8.22 0 0 1-1.26-4.4c0-4.55 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.55-3.7 8.24-8.25 8.24Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.04-.38-1.98-1.22-.73-.65-1.23-1.46-1.37-1.7-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.41-.42-.56-.43-.14-.01-.31-.01-.48-.01-.17 0-.44.06-.67.31-.23.25-.87.85-.87 2.08s.89 2.42 1.02 2.59c.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.08.14-1.18-.06-.11-.23-.17-.48-.29Z" />
    </svg>
  );
}

/**
 * Share row for post/event detail pages: WhatsApp share link + copy-link
 * button (Clipboard API, with a sonner toast confirmation). `path` is the
 * page's own relative URL (e.g. `/kegiatan/slug`) — the full absolute URL
 * is only resolved client-side via `window.location.origin` after mount so
 * the server-rendered and first client-rendered markup still match.
 */
export function ShareButtons({ title, path }: { title: string; path: string }) {
  const [origin, setOrigin] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = `${origin}${path}`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title} — ${url}`)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Tautan disalin ke clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Gagal menyalin tautan, coba lagi.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium text-neutral-dark">Bagikan:</span>
      <Button asChild variant="outline" size="sm">
        <a href={waHref} target="_blank" rel="noreferrer">
          <WhatsappIcon className="mr-2 h-4 w-4 text-[#25D366]" />
          WhatsApp
        </a>
      </Button>
      <Button variant="outline" size="sm" onClick={handleCopy}>
        {copied ? (
          <Check className="mr-2 h-4 w-4 text-success" />
        ) : (
          <Link2 className="mr-2 h-4 w-4" />
        )}
        {copied ? "Tersalin" : "Salin Tautan"}
      </Button>
    </div>
  );
}
