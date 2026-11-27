import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { MotionProvider } from "@/components/providers/motion-provider";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fontDisplay = Poppins({
  subsets: ["latin"],
  weight: ["800"],
  style: ["italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "IATMI SM ITB",
    template: "%s | IATMI SM ITB",
  },
  description:
    "Ikatan Ahli Teknik Perminyakan Indonesia — Seksi Mahasiswa Institut Teknologi Bandung.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={cn(fontSans.variable, fontDisplay.variable)}>
      <body className="font-sans antialiased bg-background text-foreground">
        <AuthProvider>
          <MotionProvider>
            {children}
            <Toaster />
          </MotionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
