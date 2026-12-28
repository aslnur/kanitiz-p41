"use client";
import Link from "next/link";
import { useState } from "react";
import { useDepo } from "@/components/depo";
import { Etiket, tarihSaat } from "@/components/parcalar";
import { HESAPLAR, ROL_ADI } from "@/lib/hesaplar";

type ErpSatiri = { erpKodu: string; id: string; ad: string; sehir: string; ulke: string };

export default function Panel() {
  const { kullanici, durum, calistir } = useDepo();
  const [erp, setErp] = useState<ErpSatiri[] | null>(null);
  const [mesaj, setMesaj] = useState("");
  const kurum = (id: string) => durum.kurumlar.find((k) => k.id === id)!;
  const bildirimler = durum.bildirimler.filter((b) => b.kurumId === kullanici.kurumId).slice(-4).reverse();

  if (kullanici.rol === "yonetici") return (<>
    <h1>Yönetim</h1>
    <p className="aciklama">Yönetici hesapları ve soru şablonunu görür. Beyan onaylayamaz, tedarikçi belgesi açamaz.</p>
    <h2>Kullanıcılar</h2>
    <div className="tablo"><table><thead><tr><th>Kullanıcı</th><th>Rol</th><th>Firma</th></tr></thead><tbody>{HESAPLAR.map((h) => <tr key={h.kullaniciAdi}><td>{h.ad}</td><td>{ROL_ADI[h.rol]}</td><td>{kurum(h.kurumId).ad}</td></tr>)}</tbody></table></div>
    <h2>Soru şablonu</h2>
    <div className="tablo"><table><thead><tr><th>Kod</th><th>Konu</th><th>Soru</th><th>Beklenen kanıt</th></tr></thead><tbody>{durum.sorular.map((s) => <tr key={s.kod}><td className="mono">{s.kod}</td><td>{s.konu}</td><td>{s.metin}</td><td>{s.kanit}</td></tr>)}</tbody></table></div>
  </>);

  const uzman = kullanici.rol === "uzman";
  const anketler = durum.anketler.filter((a) => uzman || a.tedarikciId === kullanici.kurumId);
  async function erpGetir() {
    const y = await fetch("/api/ornek-erp").catch(() => null);
    if (y?.ok) setErp((await y.json()).tedarikciler); else setMesaj("Örnek ERP listesi alınamadı. Yeniden deneyin.");
  }
  const gonder = (id: string) => setMesaj(calistir({ tur: "ANKET_GONDER", tedarikciId: id, donem: "2027" }) ?? `2027 anketi ${kurum(id).ad} firmasına gönderildi.`);

  return (<>
    <h1>{uzman ? "Tedarikçi anketleri" : "Anketlerim"}</h1>
    <p className="aciklama">{uzman ? "İncelemede bekleyen beyanları açın, belgeye bakın ve karar verin." : "Soruları yanıtlayın, “Evet” yanıtlarına belge ekleyin ve teslim edin."}</p>
    {mesaj && <p role="status" className="mesaj">{mesaj}</p>}
    <div className="tablo"><table>
      <thead><tr>{uzman && <th>Tedarikçi</th>}<th>Dönem</th><th>Anket</th><th className="sayi">Onaylı</th><th className="sayi">İncelemede</th><th className="sayi">Geri dönen</th><th><span className="gizli">İşlem</span></th></tr></thead>
      <tbody>{anketler.map((a) => {
        const say = (...d: string[]) => durum.beyanlar.filter((b) => b.anketId === a.id && d.includes(b.durum)).length;
        return <tr key={a.id}>{uzman && <td><b>{kurum(a.tedarikciId).ad}</b><small>{kurum(a.tedarikciId).sehir} · {kurum(a.tedarikciId).aciklama}</small></td>}
          <td>{a.donem}</td><td><Etiket>{a.durum}</Etiket></td><td className="sayi">{say("Onaylandı")}</td><td className="sayi">{say("İncelemede")}</td><td className="sayi">{say("Geri gönderildi", "Reddedildi")}</td>
          <td><Link href={`/anket/${a.id}`} aria-label={`${kurum(a.tedarikciId).ad} ${a.donem} anketini aç`}>Anketi aç</Link></td></tr>;
      })}</tbody></table></div>
    {uzman && <section className="bolum"><h2>Yeni dönem anketi gönder</h2>
      <p className="aciklama">Tedarikçi listesi gerçek bir ERP yerine örnek servisten gelir.</p>
      {!erp ? <button className="dugme ikincil" onClick={erpGetir}>Örnek ERP listesini getir</button> :
        <div className="tablo"><table><thead><tr><th>ERP kodu</th><th>Tedarikçi</th><th>Şehir</th><th><span className="gizli">İşlem</span></th></tr></thead><tbody>{erp.map((t) => <tr key={t.id}><td className="mono">{t.erpKodu}</td><td>{t.ad}</td><td>{t.sehir}, {t.ulke}</td><td><button className="dugme ikincil" aria-label={`${t.ad} firmasına 2027 anketi gönder`} onClick={() => gonder(t.id)}>2027 anketi gönder</button></td></tr>)}</tbody></table></div>}
    </section>}
    <section className="bolum"><h2>Bildirimler</h2>
      <p className="aciklama">E-posta gönderilmez; gidecek ileti burada gösterilir.</p>
      {bildirimler.length ? <ul className="bildirim">{bildirimler.map((b, i) => <li key={i}><time>{tarihSaat(b.zaman)}</time>{b.metin}</li>)}</ul> : <p>Henüz bildirim yok.</p>}
    </section>
  </>);
}
