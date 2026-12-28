export type Rol = "kobi" | "uzman" | "yonetici";
export type Kullanici = { kullaniciAdi: string; ad: string; rol: Rol; kurumId: string };
export type Soru = { kod: string; konu: string; metin: string; kanit: string };
export type Kurum = { id: string; ad: string; sehir: string; ulke: string; pilot: string; aciklama: string };
export type Anket = { id: string; tedarikciId: string; donem: string; durum: "Gönderildi" | "Teslim edildi" };
export type Karar = "Onaylandı" | "Geri gönderildi" | "Reddedildi";
export type BeyanDurumu = "Taslak" | "İncelemede" | "Hayır beyanı" | Karar;
export type Beyan = {
  id: string; anketId: string; soruKodu: string; yanit: "Evet" | "Hayır" | null;
  durum: BeyanDurumu; belgeId: string | null; surumNo: number | null;
};
export type BelgeSurumu = {
  no: number; dosyaAdi: string; kaynak: "ornek" | "yukleme"; sha256: string; boyut: number;
  duzenlemeTarihi: string; gecerlilik: string; dosyaTuru?: string;
};
export type Belge = { id: string; kurumId: string; tur: string; duzenleyen: string; surumler: BelgeSurumu[] };
export type Inceleme = { beyanId: string; surumNo: number | null; karar: Karar; gerekce: string; inceleyen: string; zaman: string };
export type DenetimKaydi = { no: number; zaman: string; kullanici: string; rol: Rol; kurumId: string; islem: string; nesne: string; eski: string; yeni: string };
export type Bildirim = { kurumId: string; zaman: string; metin: string };
export type Durum = {
  sorular: Soru[]; kurumlar: Kurum[]; anketler: Anket[]; beyanlar: Beyan[]; belgeler: Belge[];
  incelemeler: Inceleme[]; denetim: DenetimKaydi[]; bildirimler: Bildirim[];
};
export type YeniBelge = Omit<BelgeSurumu, "no" | "kaynak"> & { tur: string; duzenleyen: string };
export type Eylem =
  | { tur: "YANITLA"; beyanId: string; yanit: "Evet" | "Hayır" }
  | { tur: "BELGE_EKLE"; beyanId: string; belge: YeniBelge }
  | { tur: "TESLIM_ET"; anketId: string }
  | { tur: "INCELE"; beyanId: string; karar: Karar; gerekce: string }
  | { tur: "ANKET_GONDER"; tedarikciId: string; donem: string }
  | { tur: "YETKISIZ_ERISIM"; belgeId: string };
