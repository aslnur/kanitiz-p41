import type { Kullanici } from "./turler";
// Demo hesapları bilerek sabittir ve giriş ekranında gösterilir. Gerçek ürün için uygun değildir.
export const DEMO_PAROLA = "demo2026";
export const HESAPLAR: Kullanici[] = [
  { kullaniciAdi: "uzman", ad: "Deniz Uzman", rol: "uzman", kurumId: "alici" },
  { kullaniciAdi: "metal", ad: "Ada Metal", rol: "kobi", kurumId: "metal" },
  { kullaniciAdi: "ambalaj", ad: "Can Ambalaj", rol: "kobi", kurumId: "ambalaj" },
  { kullaniciAdi: "elektrik", ad: "Ece Elektrik", rol: "kobi", kurumId: "elektrik" },
  { kullaniciAdi: "plastica", ad: "Luca Plastica", rol: "kobi", kurumId: "plastica" },
  { kullaniciAdi: "tessile", ad: "Sara Tessile", rol: "kobi", kurumId: "tessile" },
  { kullaniciAdi: "yonetici", ad: "Portal Yöneticisi", rol: "yonetici", kurumId: "alici" },
];
export const ROL_ADI = { kobi: "KOBİ kullanıcısı", uzman: "Satın alma uzmanı", yonetici: "Yönetici" } as const;
