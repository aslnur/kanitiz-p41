import { NextResponse } from "next/server";
import { DEMO_PAROLA, HESAPLAR } from "@/lib/hesaplar";
import { CEREZ, cerezDegeri } from "@/lib/oturum";

export async function POST(istek: Request) {
  const { kullaniciAdi, parola } = await istek.json().catch(() => ({}));
  const hesap = HESAPLAR.find((h) => h.kullaniciAdi === kullaniciAdi);
  if (!hesap || parola !== DEMO_PAROLA) return NextResponse.json({ hata: "Kullanıcı adı veya parola yanlış." }, { status: 401 });
  const yanit = NextResponse.json({ ad: hesap.ad });
  yanit.cookies.set(CEREZ, cerezDegeri(hesap.kullaniciAdi), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 8, secure: istek.url.startsWith("https") });
  return yanit;
}

export async function DELETE() {
  const yanit = NextResponse.json({ tamam: true });
  yanit.cookies.delete(CEREZ);
  return yanit;
}
