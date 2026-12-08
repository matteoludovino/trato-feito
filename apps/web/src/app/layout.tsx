import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import { DemoBanner } from "@/components/demo-banner";
import { SiteHeader } from "@/components/site-header";
import { Providers } from "./providers";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Trato Feito · Freelas digitais", template: "%s · Trato Feito" },
  description: "Publique um projeto, receba propostas de freelancers e pague com segurança, por etapas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${dmSans.variable} ${bricolage.variable}`}>
      <body className="min-h-screen">
        <Providers>
          <SiteHeader />
          <DemoBanner />
          {children}
        </Providers>
      </body>
    </html>
  );
}
