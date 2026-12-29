"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { baslangicDurumu, uygula } from "@/lib/kurallar";
import type { Durum, Eylem, Kullanici } from "@/lib/turler";

// Mock veri katmanı: değişiklikler bu tarayıcıda kalır. Gerçek üründe yerini PostgreSQL veritabanı alır.
const ANAHTAR = "kanit-portali-v1";

function dosyaDeposu(mod: IDBTransactionMode): Promise<IDBObjectStore> {
  return new Promise((tamam, red) => {
    const a = indexedDB.open("kanit-portali", 1);
    a.onupgradeneeded = () => a.result.createObjectStore("dosyalar");
    a.onerror = () => red(a.error);
    a.onsuccess = () => tamam(a.result.transaction("dosyalar", mod).objectStore("dosyalar"));
  });
}
const bekle = <T,>(i: IDBRequest<T>) => new Promise<T>((tamam, red) => { i.onsuccess = () => tamam(i.result); i.onerror = () => red(i.error); });
export const dosyaSakla = async (sha: string, b: Blob) => { await bekle((await dosyaDeposu("readwrite")).put(b, sha)); };
export const dosyaGetir = async (sha: string) => bekle<Blob | undefined>((await dosyaDeposu("readonly")).get(sha));

type Deger = { kullanici: Kullanici; durum: Durum; calistir: (e: Eylem) => string | null; sifirla: () => void };
const Baglam = createContext<Deger | null>(null);
export const useDepo = () => useContext(Baglam)!;

export function Depo({ kullanici, children }: { kullanici: Kullanici; children: React.ReactNode }) {
  const [durum, setDurum] = useState<Durum | null>(null);
  const guncel = useRef<Durum | null>(null);
  const yaz = useCallback((d: Durum) => {
    guncel.current = d; setDurum(d);
    try { localStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch { /* depolama kapalıysa oturum boyunca bellekte kalır */ }
  }, []);
  useEffect(() => {
    let d: Durum | null = null;
    try { d = JSON.parse(localStorage.getItem(ANAHTAR) ?? "null"); } catch { /* bozuk kayıt yok sayılır */ }
    guncel.current = d ?? baslangicDurumu(); setDurum(guncel.current);
  }, []);
  const calistir = useCallback((e: Eylem) => {
    const s = uygula(guncel.current!, e, kullanici);
    if (!s.tamam) return s.hata;
    yaz(s.durum); return null;
  }, [kullanici, yaz]);
  if (!durum) return <p className="yukleniyor">Kayıtlar yükleniyor…</p>;
  return <Baglam.Provider value={{ kullanici, durum, calistir, sifirla: () => yaz(baslangicDurumu()) }}>{children}</Baglam.Provider>;
}
