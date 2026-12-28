// Portalın iş kuralları. Saf fonksiyonlardır: arayüzden bağımsız test edilir.
import veri from "./ornek-veri.json";
import type { Belge, Beyan, BeyanDurumu, Durum, Eylem, Kullanici } from "./turler";

export const EN_AZ_GEREKCE = 10;

export function baslangicDurumu(): Durum {
  return { ...(structuredClone(veri) as unknown as Omit<Durum, "denetim" | "bildirimler">), denetim: [], bildirimler: [] };
}

export function belgeSurumu(durum: Durum, beyan: Beyan) {
  const belge = durum.belgeler.find((b) => b.id === beyan.belgeId);
  return { belge, surum: belge?.surumler.find((s) => s.no === beyan.surumNo) };
}

export type KanitEtiketi = "Kanıtlı" | "Kanıtsız" | "Süresi dolmuş" | "Belge gerekmez" | "Yanıt bekliyor";
export function kanitEtiketi(durum: Durum, beyan: Beyan, bugun = new Date()): KanitEtiketi {
  if (!beyan.yanit) return "Yanıt bekliyor";
  if (beyan.yanit === "Hayır") return "Belge gerekmez";
  const { surum } = belgeSurumu(durum, beyan);
  if (!surum) return "Kanıtsız";
  return surum.gecerlilik < bugun.toISOString().slice(0, 10) ? "Süresi dolmuş" : "Kanıtlı";
}

/** Belgeyi yalnızca sahibi olan tedarikçi ve alıcı firmanın uzmanı açabilir. */
export function belgeyiAcabilir(k: Pick<Kullanici, "rol" | "kurumId">, belgeKurumId: string) {
  return k.rol === "uzman" || (k.rol === "kobi" && k.kurumId === belgeKurumId);
}

export type Sonuc = { tamam: true; durum: Durum } | { tamam: false; hata: string };
const hata = (h: string): Sonuc => ({ tamam: false, hata: h });

/** Tek giriş noktası: her başarılı eylem denetim izine tam bir kayıt ekler. Kayıt silen bir eylem yoktur. */
export function uygula(d: Durum, e: Eylem, k: Kullanici, simdi = new Date()): Sonuc {
  const zaman = simdi.toISOString();
  const bitir = (yeni: Partial<Durum>, islem: string, nesne: string, eski: string, sonra: string): Sonuc => ({
    tamam: true,
    durum: { ...d, ...yeni, denetim: [...d.denetim, { no: d.denetim.length + 1, zaman, kullanici: k.ad, rol: k.rol, kurumId: k.kurumId, islem, nesne, eski, yeni: sonra }] },
  });
  const beyanBul = (id: string) => {
    const beyan = d.beyanlar.find((b) => b.id === id);
    const anket = d.anketler.find((a) => a.id === beyan?.anketId);
    return beyan && anket ? { beyan, anket } : null;
  };
  const beyanDegistir = (id: string, p: Partial<Beyan>) => d.beyanlar.map((b) => (b.id === id ? { ...b, ...p } : b));
  const bildir = (kurumId: string, metin: string) => [...d.bildirimler, { kurumId, zaman, metin }];

  switch (e.tur) {
    case "YANITLA": {
      const x = beyanBul(e.beyanId);
      if (!x) return hata("Beyan bulunamadı.");
      if (k.rol !== "kobi" || x.anket.tedarikciId !== k.kurumId) return hata("Bu anketi yalnızca ilgili tedarikçi yanıtlayabilir.");
      if (x.anket.durum !== "Gönderildi") return hata("Teslim edilmiş anketin yanıtı değiştirilemez.");
      const p = e.yanit === "Hayır" ? { yanit: e.yanit, belgeId: null, surumNo: null } : { yanit: e.yanit };
      return bitir({ beyanlar: beyanDegistir(e.beyanId, p) }, "Yanıt verildi", e.beyanId, x.beyan.yanit ?? "Boş", e.yanit);
    }
    case "BELGE_EKLE": {
      const x = beyanBul(e.beyanId);
      if (!x) return hata("Beyan bulunamadı.");
      if (k.rol !== "kobi" || x.anket.tedarikciId !== k.kurumId) return hata("Bu beyana yalnızca ilgili tedarikçi belge ekleyebilir.");
      if (x.beyan.yanit !== "Evet") return hata("Belge yalnızca “Evet” yanıtına eklenir.");
      const { tur, duzenleyen, ...dosya } = e.belge;
      if (!duzenleyen.trim() || !dosya.duzenlemeTarihi || !dosya.gecerlilik) return hata("Düzenleyen, düzenleme tarihi ve geçerlilik zorunludur.");
      if (![dosya.duzenlemeTarihi, dosya.gecerlilik].every((t) => /^20\d\d-\d\d-\d\d$/.test(t))) return hata("Tarihlerin yılı 2000 ile 2099 arasında olmalıdır.");
      if (dosya.gecerlilik < dosya.duzenlemeTarihi) return hata("Geçerlilik tarihi düzenleme tarihinden önce olamaz.");
      const eskiBelge = d.belgeler.find((b) => b.id === x.beyan.belgeId);
      const no = (eskiBelge?.surumler.length ?? 0) + 1;
      const surum = { ...dosya, no, kaynak: "yukleme" as const };
      const belge: Belge = eskiBelge
        ? { ...eskiBelge, surumler: [...eskiBelge.surumler, surum] }
        : { id: `belge-${e.beyanId.toLowerCase()}`, kurumId: k.kurumId, tur, duzenleyen, surumler: [surum] };
      const belgeler = eskiBelge ? d.belgeler.map((b) => (b.id === belge.id ? belge : b)) : [...d.belgeler, belge];
      const yeniDurum: BeyanDurumu = x.anket.durum === "Gönderildi" ? "Taslak" : "İncelemede";
      return bitir({ belgeler, beyanlar: beyanDegistir(e.beyanId, { belgeId: belge.id, surumNo: no, durum: yeniDurum }) },
        "Belge sürümü eklendi", e.beyanId, eskiBelge ? `v${no - 1} · ${x.beyan.durum}` : "Belge yok", `v${no} · ${yeniDurum}`);
    }
    case "TESLIM_ET": {
      const anket = d.anketler.find((a) => a.id === e.anketId);
      if (!anket) return hata("Anket bulunamadı.");
      if (k.rol !== "kobi" || anket.tedarikciId !== k.kurumId) return hata("Anketi yalnızca ilgili tedarikçi teslim edebilir.");
      if (anket.durum !== "Gönderildi") return hata("Anket zaten teslim edilmiş.");
      const bos = d.beyanlar.filter((b) => b.anketId === anket.id && !b.yanit).map((b) => b.soruKodu);
      if (bos.length) return hata(`Yanıtlanmayan sorular: ${bos.join(", ")}`);
      return bitir({
        anketler: d.anketler.map((a) => (a.id === anket.id ? { ...a, durum: "Teslim edildi" } : a)),
        beyanlar: d.beyanlar.map((b) => (b.anketId === anket.id ? { ...b, durum: b.yanit === "Hayır" ? "Hayır beyanı" : "İncelemede" } : b)),
        bildirimler: bildir("alici", `${anket.donem} anketi teslim edildi: ${d.kurumlar.find((x) => x.id === anket.tedarikciId)?.ad}`),
      }, "Anket teslim edildi", anket.id, "Gönderildi", "Teslim edildi");
    }
    case "INCELE": {
      const x = beyanBul(e.beyanId);
      if (!x) return hata("Beyan bulunamadı.");
      if (k.rol !== "uzman") return hata("İnceleme kararını yalnızca satın alma uzmanı verebilir.");
      if (x.beyan.durum !== "İncelemede") return hata("Yalnızca incelemedeki beyan için karar verilebilir.");
      const etiket = kanitEtiketi(d, x.beyan, simdi);
      if (e.karar === "Onaylandı" && etiket !== "Kanıtlı") return hata(`“${etiket}” beyan onaylanamaz.`);
      if (e.karar !== "Onaylandı" && e.gerekce.trim().length < EN_AZ_GEREKCE) return hata(`Gerekçe yazın (en az ${EN_AZ_GEREKCE} karakter).`);
      return bitir({
        beyanlar: beyanDegistir(e.beyanId, { durum: e.karar }),
        incelemeler: [...d.incelemeler, { beyanId: e.beyanId, surumNo: x.beyan.surumNo, karar: e.karar, gerekce: e.gerekce.trim(), inceleyen: k.ad, zaman }],
        bildirimler: e.karar === "Onaylandı" ? d.bildirimler : bildir(x.anket.tedarikciId, `${x.beyan.soruKodu} ${e.karar.toLowerCase()}: ${e.gerekce.trim()}`),
      }, `Karar: ${e.karar}`, e.beyanId, x.beyan.durum, e.karar);
    }
    case "ANKET_GONDER": {
      if (k.rol !== "uzman") return hata("Anketi yalnızca satın alma uzmanı gönderebilir.");
      if (!d.kurumlar.some((x) => x.id === e.tedarikciId && x.id !== "alici")) return hata("Tedarikçi bulunamadı.");
      const id = `${e.tedarikciId}-${e.donem}`;
      if (d.anketler.some((a) => a.id === id)) return hata(`Bu tedarikçiye ${e.donem} anketi zaten gönderilmiş.`);
      return bitir({
        anketler: [...d.anketler, { id, tedarikciId: e.tedarikciId, donem: e.donem, durum: "Gönderildi" }],
        beyanlar: [...d.beyanlar, ...d.sorular.map((s): Beyan => ({ id: `${id}-${s.kod}`, anketId: id, soruKodu: s.kod, yanit: null, durum: "Taslak", belgeId: null, surumNo: null }))],
        bildirimler: bildir(e.tedarikciId, `${e.donem} anketi yanıtınızı bekliyor.`),
      }, "Anket gönderildi", id, "Yok", "Gönderildi");
    }
    case "YETKISIZ_ERISIM":
      return bitir({}, "Yetkisiz erişim engellendi", e.belgeId, "—", "403");
    default:
      return hata("İzin verilmeyen işlem.");
  }
}
