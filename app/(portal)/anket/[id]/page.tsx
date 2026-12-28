"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BelgeFormu } from "@/components/belge-formu";
import { useDepo } from "@/components/depo";
import { Etiket, Zincir } from "@/components/parcalar";
import { kanitEtiketi } from "@/lib/kurallar";
import type { Beyan, Karar } from "@/lib/turler";

export default function AnketSayfasi() {
  const { id } = useParams<{ id: string }>();
  const { kullanici, durum, calistir } = useDepo();
  const [mesaj, setMesaj] = useState(""); const [hata, setHata] = useState("");
  const [acik, setAcik] = useState<string | null>(null);
  const anket = durum.anketler.find((a) => a.id === id);
  if (!anket || (kullanici.rol !== "uzman" && anket.tedarikciId !== kullanici.kurumId))
    return <><h1>Anket açılamadı</h1><p>Anket bulunamadı veya bu anketi görme yetkiniz yok.</p><p><Link href="/panel">Panele dön</Link></p></>;
  const firma = durum.kurumlar.find((k) => k.id === anket.tedarikciId)!;
  const beyanlar = durum.beyanlar.filter((b) => b.anketId === id);
  const kobi = kullanici.rol === "kobi", taslak = anket.durum === "Gönderildi";
  const yap = (h: string | null, m: string) => { setHata(h ?? ""); setMesaj(h ? "" : m); };
  return (<>
    <p className="ust"><Link href="/panel">Panel</Link> / {anket.donem}</p>
    <h1>{firma.ad}</h1>
    <p className="aciklama">{beyanlar.filter((b) => b.yanit).length}/10 soru yanıtlandı · <Etiket>{anket.durum}</Etiket> {!taslak && <Link href={`/rapor/${id}`}>Raporu aç</Link>}</p>
    <div aria-live="polite">{mesaj && <p className="mesaj">{mesaj}</p>}</div>
    {hata && <p role="alert" className="hata">{hata}</p>}
    <ol className="beyanlar">{beyanlar.map((b) => {
      const soru = durum.sorular.find((s) => s.kod === b.soruKodu)!;
      const etiket = kanitEtiketi(durum, b);
      const son = durum.incelemeler.filter((i) => i.beyanId === b.id).at(-1);
      return <li key={b.id} id={b.soruKodu}>
        <div className="beyan-ust"><span className="mono">{b.soruKodu}</span><h2>{soru.metin}</h2>{b.yanit && etiket !== "Belge gerekmez" && <Etiket>{etiket}</Etiket>}</div>
        {kobi && taslak && <div className="yanit" role="group" aria-label={`${b.soruKodu} yanıtı`}>{(["Evet", "Hayır"] as const).map((y) =>
          <button key={y} aria-pressed={b.yanit === y} onClick={() => yap(calistir({ tur: "YANITLA", beyanId: b.id, yanit: y }), "")}>{y}</button>)}</div>}
        {b.yanit && <Zincir durum={durum} beyan={b} />}
        {son?.gerekce && b.durum !== "Onaylandı" && <p className="gerekce"><b>{son.karar}</b> · v{son.surumNo ?? "–"} · {son.inceleyen}: {son.gerekce}</p>}
        <div className="satir">
          {b.belgeId && <Link href={`/belge/${b.belgeId}?s=${b.surumNo}`} aria-label={`${b.soruKodu} belgesini ve sürümlerini aç`}>Belgeyi ve sürümleri aç</Link>}
          {kobi && b.yanit === "Evet" && acik !== b.id && <button className="dugme ikincil" onClick={() => { setAcik(b.id); setMesaj(""); }}>{b.belgeId ? "Yeni sürüm yükle" : "Belge ekle"}</button>}
        </div>
        {acik === b.id && <BelgeFormu beyan={b} soru={soru} kapat={(m) => { setAcik(null); if (m) yap(null, m); }} />}
        {kullanici.rol === "uzman" && b.durum === "İncelemede" && <Inceleme beyan={b} onaylanir={etiket === "Kanıtlı"} etiket={etiket}
          karar={(k, g) => { const h = calistir({ tur: "INCELE", beyanId: b.id, karar: k, gerekce: g }); if (!h) yap(null, `${b.soruKodu}: ${k.toLocaleLowerCase("tr")}.`); return h; }} />}
      </li>;
    })}</ol>
    {kobi && taslak && <div className="teslim"><button className="dugme" onClick={() => yap(calistir({ tur: "TESLIM_ET", anketId: id }), "Anket teslim edildi. Beyanlar incelemeye alındı.")}>Anketi teslim et</button>{hata && <p className="hata" aria-hidden="true">{hata}</p>}</div>}
  </>);
}

function Inceleme({ beyan, onaylanir, etiket, karar }: { beyan: Beyan; onaylanir: boolean; etiket: string; karar: (k: Karar, g: string) => string | null }) {
  const [gerekce, setGerekce] = useState(""); const [hata, setHata] = useState("");
  const ver = (k: Karar) => setHata(karar(k, gerekce) ?? "");
  return <div className="inceleme">
    <label>Gerekçe (geri gönderme ve red için zorunlu)<textarea rows={2} value={gerekce} onChange={(e) => setGerekce(e.target.value)} /></label>
    {hata && <p role="alert" className="hata">{hata}</p>}
    <div className="satir"><button className="dugme" disabled={!onaylanir} aria-describedby={onaylanir ? undefined : `${beyan.id}-engel`} onClick={() => ver("Onaylandı")}>Onayla</button>
      <button className="dugme ikincil" onClick={() => ver("Geri gönderildi")}>Geri gönder</button><button className="dugme tehlike" onClick={() => ver("Reddedildi")}>Reddet</button>
      {!onaylanir && <span id={`${beyan.id}-engel`} className="ipucu">“{etiket}” beyan onaylanamaz.</span>}</div>
  </div>;
}
