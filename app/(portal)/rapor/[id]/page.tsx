"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useDepo } from "@/components/depo";
import { Etiket, tarih } from "@/components/parcalar";
import { belgeSurumu, kanitEtiketi } from "@/lib/kurallar";

export default function Rapor() {
  const { id } = useParams<{ id: string }>();
  const { durum, kullanici } = useDepo();
  const anket = durum.anketler.find((a) => a.id === id && a.durum === "Teslim edildi");
  if (!anket || (kullanici.rol !== "uzman" && anket.tedarikciId !== kullanici.kurumId)) return <><h1>Rapor açılamadı</h1><p>Rapor bulunamadı veya görme yetkiniz yok.</p></>;
  const firma = durum.kurumlar.find((k) => k.id === anket.tedarikciId)!;
  const beyanlar = durum.beyanlar.filter((b) => b.anketId === id);
  const onayli = beyanlar.filter((b) => b.durum === "Onaylandı");
  return (<article className="rapor">
    <p className="ust"><Link href="/rapor">Raporlar</Link> / {anket.donem}</p>
    <h1>{firma.ad} kanıt raporu</h1>
    <p className="aciklama">{firma.sehir}, {firma.ulke} · {onayli.length} onaylı beyan, {onayli.filter((b) => belgeSurumu(durum, b).surum).length} kaynak belge <button className="dugme ikincil yazdirma" onClick={() => print()}>Yazdır</button></p>
    <div className="tablo"><table><thead><tr><th>Beyan</th><th>Durum</th><th>Kaynak belge</th><th>Düzenleyen</th><th>Tarih</th><th>Sürüm</th><th>İnceleyen</th></tr></thead>
      <tbody>{beyanlar.map((b) => {
        const { belge, surum } = belgeSurumu(durum, b);
        const onay = durum.incelemeler.filter((i) => i.beyanId === b.id && i.surumNo === b.surumNo && i.karar === "Onaylandı").at(-1);
        return <tr key={b.id} data-onayli={b.durum === "Onaylandı" || undefined}><td><span className="mono">{b.soruKodu}</span> {durum.sorular.find((s) => s.kod === b.soruKodu)!.metin} <b>{b.yanit}</b></td>
          <td><Etiket>{b.durum}</Etiket></td>
          {belge && surum ? <><td><Link href={`/belge/${belge.id}?s=${surum.no}`}>{belge.tur}</Link></td><td>{belge.duzenleyen}</td><td>{tarih(surum.duzenlemeTarihi)}</td><td>v{surum.no}</td><td>{b.durum === "Onaylandı" ? onay?.inceleyen : "Onay yok"}</td></> :
            <td colSpan={5}>{b.yanit === "Hayır" ? "Belge istenmez" : <Etiket>{kanitEtiketi(durum, b)}</Etiket>}</td>}</tr>;
      })}</tbody></table></div>
    <p className="ipucu">Bu raporda görünen firma ve belgeler kurgusaldır.</p>
  </article>);
}
