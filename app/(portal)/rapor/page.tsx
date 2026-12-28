"use client";
import Link from "next/link";
import { useDepo } from "@/components/depo";
import { belgeSurumu } from "@/lib/kurallar";

export default function Raporlar() {
  const { durum, kullanici } = useDepo();
  const liste = durum.anketler.filter((a) => a.durum === "Teslim edildi" && (kullanici.rol === "uzman" || a.tedarikciId === kullanici.kurumId));
  return (<><h1>Tedarikçi raporları</h1><p className="aciklama">Pilot kabul ölçütü: her raporda onaylı beyanların tamamının belge kaynağı görünür.</p>
    {kullanici.rol === "yonetici" ? <p>Yönetici tedarikçi raporlarını göremez.</p> :
    <div className="tablo"><table><thead><tr><th>Tedarikçi</th><th>Dönem</th><th className="sayi">Onaylı beyan</th><th className="sayi">Kaynağı görünen</th><th><span className="gizli">İşlem</span></th></tr></thead><tbody>{liste.map((a) => {
      const onayli = durum.beyanlar.filter((b) => b.anketId === a.id && b.durum === "Onaylandı");
      const kaynakli = onayli.filter((b) => belgeSurumu(durum, b).surum).length;
      const ad = durum.kurumlar.find((k) => k.id === a.tedarikciId)!.ad;
      return <tr key={a.id}><td><b>{ad}</b></td><td>{a.donem}</td><td className="sayi">{onayli.length}</td><td className="sayi">{kaynakli}</td><td><Link href={`/rapor/${a.id}`} aria-label={`${ad} ${a.donem} raporunu aç`}>Raporu aç</Link></td></tr>;
    })}</tbody></table></div>}</>);
}
