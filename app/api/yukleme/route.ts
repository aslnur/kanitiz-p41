import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { adVeBoyutHatasi, EN_BUYUK_DOSYA, gercekTur } from "@/lib/dosya";
import { oturumdakiKullanici } from "@/lib/oturum";

// Dosyayı gerçekten denetler ve özetini hesaplar, ama saklamaz: Vercel'in diski kalıcı değildir.
export async function POST(istek: Request) {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) return NextResponse.json({ hata: "Önce giriş yapın." }, { status: 401 });
  if (kullanici.rol !== "kobi") return NextResponse.json({ hata: "Belgeyi yalnızca tedarikçi yükleyebilir." }, { status: 403 });
  const dosya = (await istek.formData().catch(() => null))?.get("dosya");
  if (!(dosya instanceof File)) return NextResponse.json({ hata: "Dosya seçilmedi." }, { status: 400 });
  const sorun = adVeBoyutHatasi(dosya.name, dosya.size);
  if (sorun) return NextResponse.json({ hata: sorun }, { status: dosya.size > EN_BUYUK_DOSYA ? 413 : 415 });
  const icerik = new Uint8Array(await dosya.arrayBuffer());
  const dosyaTuru = gercekTur(icerik);
  if (!dosyaTuru) return NextResponse.json({ hata: "Dosyanın içeriği PDF, PNG veya JPG değil." }, { status: 415 });
  return NextResponse.json({ dosyaAdi: dosya.name, boyut: dosya.size, dosyaTuru, sha256: createHash("sha256").update(icerik).digest("hex") });
}
