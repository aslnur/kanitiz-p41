import Link from "next/link";
import { redirect } from "next/navigation";
import { GirisFormu } from "@/components/giris-formu";
import { oturumdakiKullanici } from "@/lib/oturum";

export default async function Giris() {
  if (await oturumdakiKullanici()) redirect("/panel");
  return (
    <main id="icerik" className="giris">
      <section>
        <p className="ust">P41 · Ders prototipi</p>
        <h1>Tedarikçi Sürdürülebilirlik Kanıt Portalı</h1>
        <p className="giris-metin">Tedarikçinin her “Evet” yanıtını bir belgeye, belgeyi bir sürüme, sürümü de bir inceleme kararına bağlar.</p>
        <ol className="zincir buyuk">
          <li className="var"><small>Beyan</small><span>Atıkları ayrı topluyoruz</span></li>
          <li className="var"><small>Belge</small><span>Atık kayıt formu</span></li>
          <li className="var"><small>Sürüm</small><span>v2 · 31.12.2027 tarihine dek</span></li>
          <li className="var"><small>Karar</small><span>Onaylandı</span></li>
        </ol>
        <p><Link href="/sunum" className="dugme ikincil">Proje sunumunu aç</Link></p>
      </section>
      <GirisFormu />
      <footer>Aslınur Kırkpınar · 2303013079 · Yazılım Geliştirme Gereksinimleri ve Proje Yönetimi. Firmalar ve belgeler kurgusaldır.</footer>
    </main>
  );
}
