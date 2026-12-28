"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

const SLAYTLAR: { baslik: string; icerik: React.ReactNode }[] = [
  { baslik: "Tedarikçi Sürdürülebilirlik Kanıt Portalı", icerik: <><p>Her beyanın arkasındaki belgeyi gösteren portal.</p><p className="kunye">Aslınur Kırkpınar · 2303013079<br />Yazılım Geliştirme Gereksinimleri ve Proje Yönetimi · Proje P41</p></> },
  { baslik: "“Evet” demek kolay, kanıtını bulmak zor", icerik: <><p>Alıcı firma tedarikçisine çevreyle ilgili sorular sorar. KOBİ yanıtlar, belge e-postada kalır.</p><ul><li>Beyan hangi belgeye dayanıyor?</li><li>Belge hâlâ geçerli mi?</li><li>Kim, hangi sürüme bakarak onayladı?</li></ul></> },
  { baslik: "Çözüm: kopmayan bir kanıt zinciri", icerik: <><ol className="zincir buyuk"><li className="var"><small>Beyan</small><span>Evet, kaydediyoruz</span></li><li className="var"><small>Belge</small><span>Elektrik dökümü</span></li><li className="eksik"><small>Sürüm</small><span>v1 · süresi dolmuş</span></li><li className="eksik"><small>Karar</small><span>Geri gönderildi</span></li></ol><p>Halkalardan biri eksikse beyan onaylanmaz. Örnekte belgenin süresi dolduğu için zincir kopuktur.</p></> },
  { baslik: "Üç rol, tek akış", icerik: <ol className="adimlar"><li><b>Satın alma uzmanı</b> 10 soruluk anketi gönderir.</li><li><b>KOBİ</b> yanıtlar ve her “Evet” için belge yükler.</li><li><b>Uzman</b> onaylar ya da gerekçeyle geri gönderir.</li><li><b>KOBİ</b> yeni sürüm yükler, eski sürüm saklanır.</li><li><b>Rapor</b> her onaylı beyanın kaynağını gösterir.</li></ol> },
  { baslik: "Kuralları görerek deneyin", icerik: <ul><li>4 MB üstü veya PDF, PNG, JPG dışı dosya kabul edilmez.</li><li>Belgesiz ya da süresi geçmiş beyan onaylanamaz.</li><li>Gerekçesiz geri gönderme kaydedilmez.</li><li>Bir KOBİ başka firmanın belgesini açamaz: 403.</li><li>Her işlem denetim izine yazılır.</li></ul> },
  { baslik: "Beş tedarikçi, beş farklı durum", icerik: <div className="tablo"><table><thead><tr><th>Tedarikçi</th><th>Pilot</th><th>Gösterdiği durum</th></tr></thead><tbody><tr><td>Örnek Metal</td><td>Konya</td><td>Belgeleri tam</td></tr><tr><td>Örnek Ambalaj</td><td>Konya</td><td>İki beyan kanıtsız</td></tr><tr><td>Örnek Elektrik</td><td>Konya</td><td>Bir belgenin süresi dolmuş</td></tr><tr><td>Esempio Plastica</td><td>Bologna</td><td>Belge v2’ye güncellenmiş</td></tr><tr><td>Esempio Tessile</td><td>Bologna</td><td>İnceleme sürüyor</td></tr></tbody></table></div> },
  { baslik: "Ne gerçek, ne örnek?", icerik: <div className="iki"><div><h3>Çalışıyor</h3><ul><li>İmzalı oturum ve rol kontrolü</li><li>Dosya türü, boyutu ve SHA-256</li><li>İnceleme, sürüm, denetim izi, rapor</li></ul></div><div><h3>Örnek</h3><ul><li>Sabit hesaplar, kurgusal firmalar</li><li>Kayıtlar tarayıcıda; PostgreSQL yok</li><li>ERP listesi ve e-posta bildirimi</li></ul></div></div> },
  { baslik: "Avrupa ölçeğine nasıl taşınır?", icerik: <><p>Aynı 10 soru, aynı belge bilgileri ve aynı inceleme akışı iki ülkede sınanır. Ortak çıktı, açık bir kanıt şablonudur.</p><p><Link className="dugme" href="/">Prototipi aç</Link></p></> },
];

export function Sunum() {
  const [i, setI] = useState(0);
  const git = (n: number) => setI((x) => Math.min(SLAYTLAR.length - 1, Math.max(0, x + n)));
  useEffect(() => {
    const tus = (e: KeyboardEvent) => { if (e.key === "ArrowRight" || e.key === "PageDown") git(1); if (e.key === "ArrowLeft" || e.key === "PageUp") git(-1); };
    addEventListener("keydown", tus); return () => removeEventListener("keydown", tus);
  }, []);
  return (<main id="icerik" className="sunum"><section aria-live="polite"><h1>{SLAYTLAR[i].baslik}</h1><div>{SLAYTLAR[i].icerik}</div></section>
    <footer><Link href="/">Portala dön</Link><span>{i + 1} / {SLAYTLAR.length}</span><div className="satir"><button className="dugme ikincil" onClick={() => git(-1)} disabled={i === 0}>Önceki</button><button className="dugme ikincil" onClick={() => git(1)} disabled={i === SLAYTLAR.length - 1}>Sonraki</button></div></footer></main>);
}
