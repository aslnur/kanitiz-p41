"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_PAROLA, HESAPLAR, ROL_ADI } from "@/lib/hesaplar";

export function GirisFormu() {
  const yonlendir = useRouter();
  const [ad, setAd] = useState("uzman");
  const [parola, setParola] = useState(DEMO_PAROLA);
  const [hata, setHata] = useState("");
  const [bekliyor, setBekliyor] = useState(false);
  async function gir(e: React.FormEvent) {
    e.preventDefault(); setBekliyor(true); setHata("");
    const y = await fetch("/api/oturum", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kullaniciAdi: ad, parola }) }).catch(() => null);
    if (y?.ok) { yonlendir.push("/panel"); yonlendir.refresh(); return; }
    setHata(y ? (await y.json()).hata : "Sunucuya ulaşılamadı. Yeniden deneyin."); setBekliyor(false);
  }
  return (
    <form className="kart" onSubmit={gir}>
      <h2>Giriş yap</h2>
      <label>Kullanıcı adı<input value={ad} onChange={(e) => setAd(e.target.value)} autoComplete="off" required /></label>
      <label>Parola<input value={parola} onChange={(e) => setParola(e.target.value)} autoComplete="off" required /></label>
      {hata && <p role="alert" className="hata">{hata}</p>}
      <button className="dugme" disabled={bekliyor}>{bekliyor ? "Giriliyor…" : "Giriş yap"}</button>
      <fieldset><legend>Demo hesapları (parola: {DEMO_PAROLA})</legend>
        <div className="hesaplar">{HESAPLAR.map((h) => (
          <button type="button" key={h.kullaniciAdi} aria-pressed={ad === h.kullaniciAdi} onClick={() => { setAd(h.kullaniciAdi); setParola(DEMO_PAROLA); }}><b>{h.kullaniciAdi}</b><small>{ROL_ADI[h.rol]}</small></button>))}
        </div></fieldset>
    </form>
  );
}
