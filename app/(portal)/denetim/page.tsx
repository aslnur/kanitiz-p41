"use client";
import { useDepo } from "@/components/depo";
import { tarihSaat } from "@/components/parcalar";
import { ROL_ADI } from "@/lib/hesaplar";

export default function Denetim() {
  const { durum, kullanici } = useDepo();
  const kayitlar = durum.denetim.filter((x) => kullanici.rol !== "kobi" || x.kurumId === kullanici.kurumId || x.nesne.startsWith(`${kullanici.kurumId}-`)).slice().reverse();
  return (<><h1>Denetim izi</h1><p className="aciklama">Her durum değişikliği kişi, zaman, eski ve yeni değerle yazılır. Tek tek kayıt silinemez veya değiştirilemez.</p>
    {kayitlar.length ? <div className="tablo"><table><thead><tr><th className="sayi">No</th><th>Zaman</th><th>Kişi</th><th>İşlem</th><th>Kayıt</th><th>Eski</th><th>Yeni</th></tr></thead><tbody>{kayitlar.map((x) =>
      <tr key={x.no}><td className="sayi">{x.no}</td><td>{tarihSaat(x.zaman)}</td><td>{x.kullanici}<small>{ROL_ADI[x.rol]}</small></td><td>{x.islem}</td><td className="mono">{x.nesne}</td><td>{x.eski}</td><td>{x.yeni}</td></tr>)}</tbody></table></div>
      : <p>Henüz kayıt yok. Bir anketi yanıtlayın, belge yükleyin veya karar verin; işlem burada görünür.</p>}</>);
}
