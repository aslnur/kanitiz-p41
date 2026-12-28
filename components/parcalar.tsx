import type { Beyan, Durum } from "@/lib/turler";
import { belgeSurumu, kanitEtiketi } from "@/lib/kurallar";

export const tarih = (t: string) => new Date(t).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric" });
export const tarihSaat = (t: string) => new Date(t).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
export const boyut = (b: number) => b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB`;

const RENK: Record<string, string> = {
  "Onaylandı": "yesil", "Kanıtlı": "yesil", "Teslim edildi": "yesil", "İncelemede": "sari", "Gönderildi": "sari", "Geri gönderildi": "kirmizi",
  "Reddedildi": "kirmizi", "Kanıtsız": "kirmizi", "Süresi dolmuş": "kirmizi",
};
export const Etiket = ({ children }: { children: string }) => <span className={`etiket ${RENK[children] ?? ""}`}>{children}</span>;

/** Beyan → belge → sürüm → karar. Eksik halka kesik çizgiyle görünür. */
export function Zincir({ durum, beyan }: { durum: Durum; beyan: Beyan }) {
  const { belge, surum } = belgeSurumu(durum, beyan);
  const kanit = kanitEtiketi(durum, beyan);
  if (beyan.yanit === "Hayır") return <p className="zincir-yok">“Hayır” yanıtı için belge istenmez.</p>;
  const halkalar = [
    { ad: "Beyan", deger: beyan.yanit ?? "Yanıt yok", var: !!beyan.yanit },
    { ad: "Belge", deger: belge?.tur ?? "Belge yok", var: !!belge },
    { ad: "Sürüm", deger: surum ? `v${surum.no} · ${kanit === "Süresi dolmuş" ? "süresi dolmuş" : `${tarih(surum.gecerlilik)} tarihine dek`}` : "Sürüm yok", var: kanit === "Kanıtlı" },
    { ad: "Karar", deger: beyan.durum === "Taslak" ? "Teslim bekliyor" : beyan.durum, var: beyan.durum === "Onaylandı" },
  ];
  return <ol className="zincir">{halkalar.map((h) => <li key={h.ad} className={h.var ? "var" : "eksik"}><small>{h.ad}</small><span>{h.deger}</span></li>)}</ol>;
}
