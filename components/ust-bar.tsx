"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ROL_ADI } from "@/lib/hesaplar";
import { useDepo } from "./depo";

export function UstBar() {
  const { kullanici, durum, sifirla } = useDepo();
  const yol = usePathname(), yonlendir = useRouter();
  const menu = [["/panel", "Panel"], ...(kullanici.rol !== "yonetici" ? [["/rapor", "Raporlar"]] : []), ["/denetim", "Denetim izi"], ["/sunum", "Sunum"]];
  async function cik() { await fetch("/api/oturum", { method: "DELETE" }); yonlendir.push("/"); yonlendir.refresh(); }
  return (
    <header className="bar">
      <Link href="/panel" className="marka">Kanıt Portalı</Link>
      <nav aria-label="Ana menü">{menu.map(([h, a]) => <Link key={h} href={h} aria-current={yol.startsWith(h) ? "page" : undefined}>{a}</Link>)}</nav>
      <div className="kimlik"><span><b>{kullanici.ad}</b><small>{ROL_ADI[kullanici.rol]} · {durum.kurumlar.find((k) => k.id === kullanici.kurumId)?.ad}</small></span>
        <button onClick={() => { if (confirm("Bu tarayıcıdaki demo kayıtları, denetim izi dahil, ilk hâline dönsün mü?")) sifirla(); }}>Demoyu sıfırla</button>
        <button onClick={cik}>Çıkış yap</button></div>
    </header>
  );
}
