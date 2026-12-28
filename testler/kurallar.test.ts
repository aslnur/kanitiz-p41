import { describe, expect, it } from "vitest";
import { adVeBoyutHatasi, gercekTur } from "../lib/dosya";
import { HESAPLAR } from "../lib/hesaplar";
import { baslangicDurumu, belgeSurumu, belgeyiAcabilir, kanitEtiketi, uygula } from "../lib/kurallar";
import type { Durum, Eylem, Kullanici, YeniBelge } from "../lib/turler";

const kim = (ad: string) => HESAPLAR.find((h) => h.kullaniciAdi === ad)!;
const gun = new Date("2026-12-20T09:00:00Z");
const yap = (d: Durum, e: Eylem, k: Kullanici) => uygula(d, e, k, gun);
const olmali = (d: Durum, e: Eylem, k: Kullanici) => { const s = yap(d, e, k); if (!s.tamam) throw new Error(s.hata); return s.durum; };
const belge = (p: Partial<YeniBelge> = {}): YeniBelge => ({ tur: "Test belgesi", duzenleyen: "Örnek", dosyaAdi: "a.pdf", boyut: 10, sha256: "x", dosyaTuru: "application/pdf", duzenlemeTarihi: "2026-12-01", gecerlilik: "2027-12-01", ...p });
const yeniAnket = () => olmali(baslangicDurumu(), { tur: "ANKET_GONDER", tedarikciId: "metal", donem: "2027" }, kim("uzman"));

describe("Kabul testleri (iş kuralları)", () => {
  it("TV-01 eksik anket engellenir, tam anket teslim edilir", () => {
    let d = yeniAnket();
    for (let i = 1; i <= 9; i++) d = olmali(d, { tur: "YANITLA", beyanId: `metal-2027-S0${i}`, yanit: "Evet" }, kim("metal"));
    expect(yap(d, { tur: "TESLIM_ET", anketId: "metal-2027" }, kim("metal"))).toEqual({ tamam: false, hata: "Yanıtlanmayan sorular: S10" });
    d = olmali(d, { tur: "YANITLA", beyanId: "metal-2027-S10", yanit: "Hayır" }, kim("metal"));
    d = olmali(d, { tur: "TESLIM_ET", anketId: "metal-2027" }, kim("metal"));
    expect(d.anketler.at(-1)!.durum).toBe("Teslim edildi");
  });
  it("TV-02 belgesiz Evet yanıtı Kanıtsız olur ve onaylanamaz", () => {
    const d = baslangicDurumu(), b = d.beyanlar.find((x) => x.id === "ambalaj-2026-S06")!;
    expect(kanitEtiketi(d, b, gun)).toBe("Kanıtsız");
    expect(yap(d, { tur: "INCELE", beyanId: b.id, karar: "Onaylandı", gerekce: "" }, kim("uzman")).tamam).toBe(false);
  });
  it("TV-03 5 tedarikçide onaylı her beyanın kaynağı bulunur", () => {
    const d = baslangicDurumu(), onayli = d.beyanlar.filter((b) => b.durum === "Onaylandı");
    expect(new Set(onayli.map((b) => b.anketId)).size).toBe(5);
    for (const b of onayli) {
      const { belge, surum } = belgeSurumu(d, b);
      expect(belge?.duzenleyen && surum?.dosyaAdi && surum.duzenlemeTarihi && surum.sha256).toBeTruthy();
      expect(d.incelemeler.some((i) => i.beyanId === b.id && i.surumNo === b.surumNo && i.karar === "Onaylandı")).toBe(true);
    }
  });
  it("TV-04 gerekçesiz geri gönderme ve red kaydedilmez", () => {
    for (const karar of ["Geri gönderildi", "Reddedildi"] as const)
      expect(yap(baslangicDurumu(), { tur: "INCELE", beyanId: "plastica-2026-S07", karar, gerekce: " " }, kim("uzman")).tamam).toBe(false);
  });
  it("TV-05 yeni sürüm eskisini silmez, beyan yeniden incelemeye döner", () => {
    const d = olmali(baslangicDurumu(), { tur: "BELGE_EKLE", beyanId: "metal-2026-S01", belge: belge() }, kim("metal"));
    expect(d.belgeler.find((b) => b.id === "metal-s01")!.surumler.map((s) => s.no)).toEqual([1, 2]);
    expect(d.beyanlar.find((b) => b.id === "metal-2026-S01")).toMatchObject({ durum: "İncelemede", surumNo: 2 });
  });
  it("TV-06 10 işlem 10 kayıt üretir, kayıt silinemez", () => {
    let d = yeniAnket();
    for (let i = 1; i <= 9; i++) d = olmali(d, { tur: "YANITLA", beyanId: `metal-2027-S0${i}`, yanit: "Evet" }, kim("metal"));
    expect(d.denetim).toHaveLength(10);
    expect(d.denetim.every((x) => x.kullanici && x.zaman && x.eski && x.yeni)).toBe(true);
    for (const h of HESAPLAR) expect(yap(d, { tur: "DENETIM_SIL" } as unknown as Eylem, h)).toEqual({ tamam: false, hata: "İzin verilmeyen işlem." });
  });
  it("TV-08 firma ve rol sınırı", () => {
    expect(belgeyiAcabilir(kim("metal"), "ambalaj")).toBe(false);
    expect(belgeyiAcabilir(kim("metal"), "metal")).toBe(true);
    expect(belgeyiAcabilir(kim("yonetici"), "metal")).toBe(false);
    expect(yap(baslangicDurumu(), { tur: "BELGE_EKLE", beyanId: "ambalaj-2026-S06", belge: belge() }, kim("metal")).tamam).toBe(false);
    expect(yap(baslangicDurumu(), { tur: "INCELE", beyanId: "plastica-2026-S07", karar: "Onaylandı", gerekce: "" }, kim("yonetici")).tamam).toBe(false);
  });
  it("TV-11 geçerliliği dün biten belge onaylanamaz", () => {
    const d = olmali(baslangicDurumu(), { tur: "BELGE_EKLE", beyanId: "ambalaj-2026-S06", belge: belge({ gecerlilik: "2026-12-19" }) }, kim("ambalaj"));
    expect(kanitEtiketi(d, d.beyanlar.find((b) => b.id === "ambalaj-2026-S06")!, gun)).toBe("Süresi dolmuş");
    expect(yap(d, { tur: "INCELE", beyanId: "ambalaj-2026-S06", karar: "Onaylandı", gerekce: "" }, kim("uzman")).tamam).toBe(false);
  });
  it("bozuk veya ters tarih kabul edilmez", () => {
    for (const p of [{ gecerlilik: "22028-03-11" }, { gecerlilik: "2020-01-01" }, { duzenlemeTarihi: "" }])
      expect(yap(baslangicDurumu(), { tur: "BELGE_EKLE", beyanId: "ambalaj-2026-S06", belge: belge(p) }, kim("ambalaj")).tamam).toBe(false);
  });
  it("TV-12 dosya türü ve boyutu", () => {
    expect(adVeBoyutHatasi("a.exe", 10)).toContain("PDF");
    expect(adVeBoyutHatasi("a.pdf", 5 * 1024 * 1024)).toContain("4 MB");
    expect(adVeBoyutHatasi("a.pdf", 1000)).toBeNull();
    expect(gercekTur(new TextEncoder().encode("MZ sahte"))).toBeNull();
  });
});
