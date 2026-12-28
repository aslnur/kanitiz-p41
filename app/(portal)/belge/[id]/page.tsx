"use client";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { dosyaGetir, useDepo } from "@/components/depo";
import { boyut, tarih } from "@/components/parcalar";
import { belgeyiAcabilir } from "@/lib/kurallar";

export default function BelgeSayfasi() { return <Suspense><Belge /></Suspense>; }

function Belge() {
  const { id } = useParams<{ id: string }>();
  const istenen = Number(useSearchParams().get("s"));
  const { durum, kullanici, calistir } = useDepo();
  const belge = durum.belgeler.find((b) => b.id === id);
  const surum = belge?.surumler.find((s) => s.no === istenen) ?? belge?.surumler.at(-1);
  const [url, setUrl] = useState(""); const [sonuc, setSonuc] = useState<"bekliyor" | "tamam" | "yasak" | "yok">("bekliyor");
  const yazildi = useRef(false);
  const sha = surum?.sha256, kaynak = surum?.kaynak, no = surum?.no, sahip = belge?.kurumId;
  useEffect(() => {
    let iptal = false, adres = ""; setSonuc("bekliyor"); setUrl("");
    (async () => {
      if (!sha || !sahip) return setSonuc("yok");
      let icerik: Blob | undefined, yasak = false;
      if (kaynak === "ornek") { // yetki kararını sunucu verir
        const y = await fetch(`/api/belgeler/${id}/${no}`); yasak = y.status === 403; if (y.ok) icerik = await y.blob();
      } else { yasak = !belgeyiAcabilir(kullanici, sahip); if (!yasak) icerik = await dosyaGetir(sha); }
      if (iptal) return;
      if (yasak) { if (!yazildi.current) { yazildi.current = true; calistir({ tur: "YETKISIZ_ERISIM", belgeId: id }); } return setSonuc("yasak"); }
      if (!icerik) return setSonuc("yok");
      adres = URL.createObjectURL(icerik); setUrl(adres); setSonuc("tamam");
    })().catch(() => !iptal && setSonuc("yok"));
    return () => { iptal = true; if (adres) URL.revokeObjectURL(adres); };
  }, [id, sha, kaynak, no, sahip, kullanici, calistir]);

  if (sonuc === "yasak") return <><h1>Erişim engellendi (403)</h1><p>Bu belge başka bir firmaya ait. Deneme denetim izine yazıldı.</p><p><Link href="/panel">Panele dön</Link></p></>;
  if (!belge || !surum) return <><h1>Belge bulunamadı</h1><p><Link href="/panel">Panele dön</Link></p></>;
  if (sonuc === "bekliyor") return <p>Belge açılıyor…</p>;
  const beyan = durum.beyanlar.find((b) => b.belgeId === id);
  return (<>
    <p className="ust">{beyan && <Link href={`/anket/${beyan.anketId}#${beyan.soruKodu}`}>Ankete dön</Link>}</p>
    <h1>{belge.tur}</h1>
    <p className="aciklama">{durum.kurumlar.find((k) => k.id === belge.kurumId)?.ad} · Düzenleyen: {belge.duzenleyen}</p>
    <div className="belge">
      <aside><h2>Sürümler</h2><ol className="surumler" reversed>{[...belge.surumler].reverse().map((s) => <li key={s.no}>
        <Link href={`/belge/${id}?s=${s.no}`} aria-current={s.no === surum.no ? "true" : undefined}><b>v{s.no}{s.no === belge.surumler.length ? " · güncel" : ""}</b><small>{tarih(s.duzenlemeTarihi)} – {tarih(s.gecerlilik)}</small></Link></li>)}</ol>
        <dl><dt>Dosya</dt><dd>{surum.dosyaAdi}</dd><dt>Boyut</dt><dd>{boyut(surum.boyut)}</dd><dt>SHA-256</dt><dd className="mono">{surum.sha256}</dd></dl></aside>
      <div className="onizleme">{sonuc === "yok" ? <p className="hata">Dosya bu tarayıcıda bulunamadı. Yüklenen dosyalar yalnızca yüklendikleri tarayıcıda açılır.</p> : <>
        <p><a href={url} target="_blank" rel="noreferrer">Yeni sekmede aç</a></p>
        {surum.dosyaTuru?.startsWith("image/") ? <img src={url} alt={`${belge.tur}, sürüm ${surum.no}`} /> : <iframe src={url} title={`${belge.tur}, sürüm ${surum.no}`} />}</>}</div>
    </div>
  </>);
}
