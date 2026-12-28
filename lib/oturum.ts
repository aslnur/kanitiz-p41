import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { HESAPLAR } from "./hesaplar";
import type { Kullanici } from "./turler";

export const CEREZ = "oturum";
const imza = (ad: string) => createHmac("sha256", process.env.OTURUM_ANAHTARI || "yalnizca-demo").update(ad).digest("hex");
export const cerezDegeri = (ad: string) => `${ad}.${imza(ad)}`;

export async function oturumdakiKullanici(): Promise<Kullanici | null> {
  const [ad, gelen] = ((await cookies()).get(CEREZ)?.value ?? "").split(".");
  if (!ad || !gelen) return null;
  const a = Buffer.from(gelen), b = Buffer.from(imza(ad));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return HESAPLAR.find((h) => h.kullaniciAdi === ad) ?? null;
}
