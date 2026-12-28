"use client";
import { useRef, useState } from "react";
import { adVeBoyutHatasi, IZINLI_UZANTILAR } from "@/lib/dosya";
import type { Beyan, Soru } from "@/lib/turler";
import { dosyaSakla, useDepo } from "./depo";

export function BelgeFormu({ beyan, soru, kapat }: { beyan: Beyan; soru: Soru; kapat: (mesaj?: string) => void }) {
  const { calistir, durum, kullanici } = useDepo();
  const form = useRef<HTMLFormElement>(null);
  const [hata, setHata] = useState(""); const [bekliyor, setBekliyor] = useState(false);
  const firma = durum.kurumlar.find((k) => k.id === kullanici.kurumId)!.ad;
  async function yukle(e: React.FormEvent) {
    e.preventDefault(); setHata("");
    const f = new FormData(form.current!), dosya = f.get("dosya") as File;
    if (!dosya?.name) return setHata("Bir dosya seçin.");
    const sorun = adVeBoyutHatasi(dosya.name, dosya.size);
    if (sorun) return setHata(sorun);
    setBekliyor(true);
    try {
      const gonder = new FormData(); gonder.set("dosya", dosya);
      const y = await fetch("/api/yukleme", { method: "POST", body: gonder });
      const s = await y.json();
      if (!y.ok) return setHata(s.hata);
      await dosyaSakla(s.sha256, new Blob([dosya], { type: s.dosyaTuru }));
      const h = calistir({ tur: "BELGE_EKLE", beyanId: beyan.id, belge: { ...s, tur: soru.kanit, duzenleyen: String(f.get("duzenleyen")), duzenlemeTarihi: String(f.get("duzenleme")), gecerlilik: String(f.get("gecerlilik")) } });
      if (h) setHata(h); else kapat(`${soru.kod} için belge eklendi.`);
    } catch { setHata("Dosya yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin."); } finally { setBekliyor(false); }
  }
  return (
    <form ref={form} className="belge-formu" onSubmit={yukle} noValidate>
      <label className="genis">Dosya<input type="file" name="dosya" accept={IZINLI_UZANTILAR.join(",")} aria-describedby={`${beyan.id}-kural`} /></label>
      <p id={`${beyan.id}-kural`} className="genis ipucu">PDF, PNG veya JPG; en fazla 4 MB. Beklenen kanıt: {soru.kanit}.</p>
      <label>Düzenleyen<input name="duzenleyen" defaultValue={firma} /></label>
      <label>Düzenleme tarihi<input type="date" name="duzenleme" /></label>
      <label>Geçerlilik bitişi<input type="date" name="gecerlilik" /></label>
      {hata && <p role="alert" className="hata genis">{hata}</p>}
      <div className="genis satir"><button className="dugme" disabled={bekliyor}>{bekliyor ? "Yükleniyor…" : "Belgeyi ekle"}</button><button type="button" className="dugme ikincil" onClick={() => kapat()}>Vazgeç</button></div>
    </form>
  );
}
