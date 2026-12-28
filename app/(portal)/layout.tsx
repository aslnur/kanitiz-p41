import { redirect } from "next/navigation";
import { Depo } from "@/components/depo";
import { UstBar } from "@/components/ust-bar";
import { oturumdakiKullanici } from "@/lib/oturum";

export default async function PortalDuzeni({ children }: { children: React.ReactNode }) {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) redirect("/");
  return <Depo kullanici={kullanici}><UstBar /><main id="icerik" className="sayfa">{children}</main></Depo>;
}
