// Dosya kuralları hem tarayıcıda hem sunucuda kullanılır.
export const EN_BUYUK_DOSYA = 4 * 1024 * 1024; // Vercel istek sınırı 4,5 MB olduğu için 4 MB
export const IZINLI_UZANTILAR = [".pdf", ".png", ".jpg", ".jpeg"];

export function adVeBoyutHatasi(ad: string, boyut: number): string | null {
  const uzanti = ad.slice(ad.lastIndexOf(".")).toLowerCase();
  if (!IZINLI_UZANTILAR.includes(uzanti)) return "Yalnızca PDF, PNG ve JPG yüklenebilir.";
  if (boyut > EN_BUYUK_DOSYA) return `Dosya ${(boyut / 1048576).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} MB. En fazla 4 MB yüklenebilir.`;
  if (boyut === 0) return "Dosya boş.";
  return null;
}

/** Uzantıya güvenmez; dosyanın ilk baytlarına bakar. */
export function gercekTur(b: Uint8Array): string | null {
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "application/pdf";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  return null;
}
