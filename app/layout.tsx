import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tedarikçi Sürdürülebilirlik Kanıt Portalı", description: "P41 ders prototipi: her beyanı belgeye, sürüme ve karara bağlar." };
export default function Kok({ children }: { children: React.ReactNode }) {
  return <html lang="tr"><body><a className="atla" href="#icerik">İçeriğe geç</a>{children}</body></html>;
}
