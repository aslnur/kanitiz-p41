import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { belgeyiAcabilir } from "@/lib/kurallar";
import { oturumdakiKullanici } from "@/lib/oturum";
import veri from "@/lib/ornek-veri.json";

export async function GET(_: Request, { params }: { params: Promise<{ belgeId: string; surum: string }> }) {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) return NextResponse.json({ hata: "Önce giriş yapın." }, { status: 401 });
  const { belgeId, surum } = await params;
  const belge = veri.belgeler.find((b) => b.id === belgeId);
  if (!belge) return NextResponse.json({ hata: "Belge bulunamadı." }, { status: 404 });
  if (!belgeyiAcabilir(kullanici, belge.kurumId)) return NextResponse.json({ hata: "Bu belge başka bir firmaya ait." }, { status: 403 });
  const kayit = belge.surumler.find((s) => String(s.no) === surum);
  if (!kayit) return NextResponse.json({ hata: "Sürüm bulunamadı." }, { status: 404 });
  // Dosya adı istekten değil, kayıtlı listeden gelir.
  const icerik = await readFile(path.join(process.cwd(), "ornek-belgeler", kayit.dosyaAdi));
  return new NextResponse(new Uint8Array(icerik), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${kayit.dosyaAdi}"`, "Cache-Control": "private, no-store" } });
}
