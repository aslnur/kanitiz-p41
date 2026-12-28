import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const gir = async (p: Page, ad: string) => {
  await p.context().clearCookies(); await p.goto("/");
  await p.getByLabel("Kullanıcı adı").fill(ad);
  await p.getByRole("button", { name: "Giriş yap" }).click();
  await p.waitForURL("**/panel");
};
const ekran = (p: Page, ad: string) => p.screenshot({ path: `testler/ekran/${ad}.png` });
const soru = (p: Page, kod: string) => p.locator(`#${kod}`);
const pdf = (ad: string) => ({ name: ad, mimeType: "application/pdf", buffer: readFileSync("ornek-belgeler/ambalaj-s01-v1.pdf") });
const belgeEkle = async (p: Page, kod: string, gecerlilik: string, dugme = "Belge ekle") => {
  await soru(p, kod).getByRole("button", { name: dugme }).click();
  await p.getByLabel("Dosya").setInputFiles(pdf("yeni-belge.pdf"));
  await p.getByLabel("Düzenleme tarihi").fill("2025-12-01");
  await p.getByLabel("Geçerlilik bitişi").fill(gecerlilik);
  await p.getByRole("button", { name: "Belgeyi ekle" }).click();
  await expect(p.getByText(`${kod} için belge eklendi.`)).toBeVisible();
};
const yeniAnketGonder = async (p: Page, firma: string) => {
  await gir(p, "uzman");
  await p.getByRole("button", { name: "Örnek ERP listesini getir" }).click();
  await p.getByRole("button", { name: `${firma} firmasına 2027 anketi gönder` }).click();
  await expect(p.getByRole("status")).toContainText("gönderildi");
};
const dun = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10);

test("TV-01 tam anket teslim edilir, eksik anket engellenir", async ({ page }) => {
  await yeniAnketGonder(page, "Örnek Metal A.Ş."); await gir(page, "metal"); await page.goto("/anket/metal-2027");
  for (let i = 1; i <= 9; i++) await soru(page, `S0${i}`).getByRole("button", { name: "Evet", exact: true }).click();
  await page.getByRole("button", { name: "Anketi teslim et" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "S10" })).toHaveText("Yanıtlanmayan sorular: S10"); await ekran(page, "TV-01-eksik");
  await soru(page, "S10").getByRole("button", { name: "Hayır" }).click();
  await page.getByRole("button", { name: "Anketi teslim et" }).click();
  await expect(page.getByText("Anket teslim edildi.", { exact: false })).toBeVisible(); await page.evaluate(() => scrollTo(0, 0)); await ekran(page, "TV-01-tam");
});
test("TV-02 belgesiz Evet kanıtsızdır, onay kapalıdır", async ({ page }) => {
  await gir(page, "uzman"); await page.goto("/anket/ambalaj-2026"); const s = soru(page, "S06");
  await expect(s.getByText("Kanıtsız", { exact: true })).toBeVisible(); await expect(s.getByRole("button", { name: "Onayla" })).toBeDisabled();
  await s.scrollIntoViewIfNeeded(); await ekran(page, "TV-02");
});
test("TV-03 beş raporda onaylı beyanların kaynağı görünür", async ({ page }) => {
  await gir(page, "uzman"); let toplam = 0;
  for (const f of ["metal", "ambalaj", "elektrik", "plastica", "tessile"]) {
    await page.goto(`/rapor/${f}-2026`); await expect(page.getByRole("heading", { level: 1 })).toContainText("kanıt raporu");
    const satirlar = page.locator("tr[data-onayli]"); const n = await satirlar.count(); expect(n).toBeGreaterThan(0); toplam += n;
    for (let i = 0; i < n; i++) {
      const h = satirlar.nth(i).locator("td"); await expect(h).toHaveCount(7);
      for (const x of [2, 3, 4, 5, 6]) expect((await h.nth(x).innerText()).trim()).not.toBe("");
      const adres = new URL((await h.nth(2).locator("a").getAttribute("href"))!, "http://x"); 
      const y = await page.request.get(`/api/belgeler/${adres.pathname.split("/").at(-1)}/${adres.searchParams.get("s")}`);
      expect(y.status()).toBe(200); expect((await y.body()).subarray(0, 4).toString()).toBe("%PDF");
    }
    await ekran(page, `TV-03-${f}`);
  }
  console.log(`TV-03: 5 rapor, ${toplam} onaylı beyan, ${toplam} açılan kaynak belge`);
});
test("TV-04 gerekçesiz geri gönderme kaydedilmez", async ({ page }) => {
  await gir(page, "uzman"); await page.goto("/anket/plastica-2026"); const s = soru(page, "S07");
  await s.getByRole("button", { name: "Geri gönder" }).click(); await expect(s.getByRole("alert")).toContainText("Gerekçe yazın"); await ekran(page, "TV-04");
  await page.goto("/denetim"); await expect(page.getByText("Henüz kayıt yok.", { exact: false })).toBeVisible();
});
test("TV-05 v2 yüklenince v1 açılır, beyan incelemeye döner", async ({ page }) => {
  await gir(page, "metal"); await page.goto("/anket/metal-2026"); await belgeEkle(page, "S01", "2028-12-31", "Yeni sürüm yükle");
  await expect(soru(page, "S01").locator(".zincir")).toContainText("İncelemede");
  await soru(page, "S01").getByRole("link").click(); await expect(page.getByText("v2 · güncel")).toBeVisible(); await expect(page.locator("iframe")).toBeVisible();
  await page.getByRole("link", { name: /^v1/ }).click(); await expect(page.locator("dd").first()).toHaveText("metal-s01-v1.pdf"); await expect(page.locator("iframe")).toBeVisible(); await page.waitForTimeout(2500); await ekran(page, "TV-05");
});
test("TV-06 on işlem on kayıt üretir, silme düğmesi yoktur", async ({ page }) => {
  await yeniAnketGonder(page, "Örnek Metal A.Ş."); await gir(page, "metal"); await page.goto("/anket/metal-2027");
  for (let i = 1; i <= 9; i++) await soru(page, `S0${i}`).getByRole("button", { name: "Evet", exact: true }).click();
  await page.goto("/denetim"); await expect(page.locator("tbody tr")).toHaveCount(10); await expect(page.locator("main").getByRole("button")).toHaveCount(0); await ekran(page, "TV-06");
});
test("TV-08 başka firmanın belgesi 403 döner ve deneme kaydedilir", async ({ page }) => {
  await gir(page, "metal"); expect((await page.request.get("/api/belgeler/ambalaj-s01/1")).status()).toBe(403); expect((await page.request.get("/api/belgeler/metal-s01/1")).status()).toBe(200);
  await page.goto("/belge/ambalaj-s01?s=1"); await expect(page.getByRole("heading", { name: "Erişim engellendi (403)" })).toBeVisible(); await ekran(page, "TV-08");
  await page.goto("/denetim"); await expect(page.getByText("Yetkisiz erişim engellendi")).toHaveCount(1);
  await page.context().clearCookies(); expect((await page.request.get("/api/belgeler/metal-s01/1")).status()).toBe(401);
});
test("TV-09 rapor 10 denemenin en az 9'unda 3 saniyede açılır", async ({ page }) => {
  await gir(page, "uzman"); const s: number[] = [];
  for (let i = 0; i < 10; i++) { const t = Date.now(); await page.goto("/rapor/metal-2026"); await expect(page.locator("tbody tr")).toHaveCount(10); s.push(Date.now() - t); }
  console.log(`TV-09: en uzun ${Math.max(...s)} ms, süreler ${s.join(", ")}`); expect(s.filter((x) => x <= 3000).length).toBeGreaterThanOrEqual(9);
});
test("TV-10 teslim, belge bağlama ve inceleme klavyeyle yapılır", async ({ page }) => {
  const tusla = async (hedef: ReturnType<Page["locator"]>, tus = "Enter") => { // yalnızca Tab ile hedefe gider
    await hedef.waitFor(); for (let i = 0; i < 150; i++) { if (await hedef.evaluate((e) => e === document.activeElement)) { await page.keyboard.press(tus); return; } await page.keyboard.press("Tab"); } throw new Error("Klavyeyle ulaşılamadı"); };
  await yeniAnketGonder(page, "Örnek Metal A.Ş."); await gir(page, "metal"); await page.goto("/anket/metal-2027");
  for (const s of ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10"]) await tusla(soru(page, s).getByRole("button", { name: s === "S01" ? "Evet" : "Hayır", exact: true }), "Space");
  await page.locator("body").press("Home"); await page.reload();
  await tusla(soru(page, "S01").getByRole("button", { name: "Belge ekle" }));
  const secici = page.waitForEvent("filechooser"); await tusla(page.getByLabel("Dosya"), "Space"); await (await secici).setFiles(pdf("klavye.pdf"));
  for (const [ad, t] of [["Düzenleme tarihi", "12122025"], ["Geçerlilik bitişi", "12122028"]]) { const h = page.getByLabel(ad); await tusla(h, "ArrowLeft"); await page.keyboard.type(t); }
  await tusla(page.getByRole("button", { name: "Belgeyi ekle" })); await expect(page.getByText("S01 için belge eklendi.")).toBeVisible();
  await page.reload(); await tusla(page.getByRole("button", { name: "Anketi teslim et" })); await expect(page.getByText("Anket teslim edildi.", { exact: false })).toBeVisible();
  await gir(page, "uzman"); await page.goto("/anket/metal-2027"); await tusla(soru(page, "S01").getByRole("button", { name: "Onayla" })); await expect(page.getByText("S01: onaylandı.")).toBeVisible(); await expect(soru(page, "S01")).toContainText("12.12.2028"); await ekran(page, "TV-10");
});
test("TV-11 süresi dün dolan belge onaylanamaz", async ({ page }) => {
  await gir(page, "ambalaj"); await page.goto("/anket/ambalaj-2026"); await belgeEkle(page, "S06", dun());
  await gir(page, "uzman"); await page.goto("/anket/ambalaj-2026"); const s = soru(page, "S06"); await expect(s.getByText("Süresi dolmuş", { exact: true })).toBeVisible(); await expect(s.getByRole("button", { name: "Onayla" })).toBeDisabled(); await s.scrollIntoViewIfNeeded(); await ekran(page, "TV-11");
});
test("TV-12 .exe ve 5 MB dosya reddedilir", async ({ page }) => {
  await gir(page, "ambalaj"); await page.goto("/anket/ambalaj-2026"); await soru(page, "S06").getByRole("button", { name: "Belge ekle" }).click();
  const buyuk = Buffer.alloc(5 * 1024 * 1024, 1); buyuk.write("%PDF-1.4");
  for (const [f, m, ad] of [[{ name: "program.exe", mimeType: "application/octet-stream", buffer: Buffer.from("MZ") }, "Yalnızca PDF, PNG ve JPG", "tur"], [{ name: "buyuk.pdf", mimeType: "application/pdf", buffer: buyuk }, "En fazla 4 MB", "boyut"], [{ name: "sahte.pdf", mimeType: "application/pdf", buffer: Buffer.from("MZ sahte içerik") }, "içeriği PDF, PNG veya JPG değil", "sahte"]] as const) {
    await page.getByLabel("Dosya").setInputFiles(f); await page.getByRole("button", { name: "Belgeyi ekle" }).click();
    await expect(soru(page, "S06").getByRole("alert")).toContainText(m); await ekran(page, `TV-12-${ad}`);
  }
  // Arayüz atlanıp doğrudan istek atılsa da sunucu reddeder.
  expect((await page.request.post("/api/yukleme", { multipart: { dosya: { name: "a.exe", mimeType: "application/pdf", buffer: Buffer.from("MZ") } } })).status()).toBe(415);
  expect((await page.request.post("/api/yukleme", { multipart: { dosya: { name: "buyuk.pdf", mimeType: "application/pdf", buffer: buyuk } } })).status()).toBe(413);
});
