import { NextResponse } from "next/server";
import { oturumdakiKullanici } from "@/lib/oturum";
import veri from "@/lib/ornek-veri.json";

// Örnek servis: gerçek bir ERP sisteminin tedarikçi listesini taklit eder.
export async function GET() {
  const k = await oturumdakiKullanici();
  if (k?.rol !== "uzman") return NextResponse.json({ hata: "Yetkiniz yok." }, { status: k ? 403 : 401 });
  return NextResponse.json({
    kaynak: "ornek-erp",
    tedarikciler: veri.kurumlar.filter((x) => x.id !== "alici").map((x, i) => ({ erpKodu: `TED-${101 + i}`, id: x.id, ad: x.ad, sehir: x.sehir, ulke: x.ulke })),
  });
}
