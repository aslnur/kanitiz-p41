"""Sentetik firmaları, beyanları ve örnek PDF belgeleri üretir.
Kullanım: python3 araclar/ornek_veri_uret.py   (gereken paket: reportlab)"""
import hashlib, json, pathlib, random, shutil
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
random.seed(41)
KOK = pathlib.Path(__file__).resolve().parent.parent
CIKTI = KOK / "ornek-belgeler"
D = "/usr/share/fonts/truetype/dejavu/"
pdfmetrics.registerFont(TTFont("N", D + "DejaVuSans.ttf")); pdfmetrics.registerFont(TTFont("B", D + "DejaVuSans-Bold.ttf"))
AYLAR = ["Oca","Şub","Mar","Nis","May","Haz","Tem","Ağu","Eyl","Eki","Kas","Ara"]
SORULAR = [
 ("S01","Enerji","Yıllık elektrik tüketiminizi kaydediyor musunuz?","Elektrik tüketim dökümü","kWh"),
 ("S02","Enerji","Yenilenebilir kaynaktan enerji kullanıyor musunuz?","Güneş paneli üretim kaydı","kWh"),
 ("S03","Karbon","Son yıl için sera gazı emisyonunuzu hesapladınız mı?","Emisyon hesap tablosu","tCO2e"),
 ("S04","Karbon","Emisyon azaltma hedefiniz var mı?","Emisyon azaltma hedefi",None),
 ("S05","Atık","Atıklarınızı türüne göre ayrı topluyor musunuz?","Atık kayıt formu","kg"),
 ("S06","Atık","Atıklarınızı yetkili bir firmaya teslim ediyor musunuz?","Atık teslim belgesi","kg"),
 ("S07","Su","Yıllık su tüketiminizi kaydediyor musunuz?","Su tüketim dökümü","m³"),
 ("S08","Su","Su tüketimini azaltan bir uygulamanız var mı?","Su tasarrufu uygulama raporu",None),
 ("S09","Genel","Yazılı bir çevre politikanız var mı?","Çevre politikası",None),
 ("S10","Genel","Çalışanlara çevre eğitimi veriyor musunuz?","Eğitim katılım kaydı (karartılmış)",None)]
METIN = {"S04":["2025 yılı başlangıç yılı olarak alınmıştır.","2030 yılına kadar emisyonun %20 azaltılması hedeflenir.","Hedef, yönetim tarafından yılda bir gözden geçirilir."],
 "S08":["Soğutma suyu kapalı devreye alınmıştır.","Musluklara debi sınırlayıcı takılmıştır.","Uygulama sonrası aylık sayaç değerleri izlenmektedir."],
 "S09":["Firma, çevre mevzuatına uymayı taahhüt eder.","Enerji, su ve atık verileri düzenli kaydedilir.","Politika tüm çalışanlara duyurulur."],
 "S10":["Konu: Atık ayrıştırma ve enerji tasarrufu","Süre: 2 saat · Katılımcı sayısı: 14","Katılımcı adları kişisel veri olduğu için karartılmıştır:","██████████   ████████   ███████████   █████████"]}
FIRMALAR = [
 ("metal","Örnek Metal A.Ş.","Konya","Türkiye","A","Belgeleri tam tedarikçi"),
 ("ambalaj","Örnek Ambalaj Ltd.","Konya","Türkiye","A","Belgeleri eksik tedarikçi"),
 ("elektrik","Örnek Elektrik Ltd.","Konya","Türkiye","A","Süresi dolmuş belgesi olan tedarikçi"),
 ("plastica","Esempio Plastica S.r.l.","Bologna","İtalya","B","Belge sürümü değişen tedarikçi"),
 ("tessile","Esempio Tessile S.r.l.","Bologna","İtalya","B","İncelemesi süren tedarikçi")]
def tr(t): return ".".join(reversed(t.split("-")))
def pdf(yol, firma, sehir, soru, no, tarih, gecer, ay=12):
    kod, konu, _, tur, birim = soru
    c = canvas.Canvas(str(yol), pagesize=A4, invariant=1); w, h = A4
    c.setTitle(f"{tur} - {firma}"); c.setAuthor("Sentetik örnek veri")
    c.setFillColor(HexColor("#9A6200")); c.rect(0, h-34, w, 34, fill=1, stroke=0)
    c.setFillColor(HexColor("#FFFFFF")); c.setFont("B", 10); c.drawCentredString(w/2, h-22, "SENTETİK ÖRNEK BELGE · Gerçek bir kuruma ait değildir")
    c.setFillColor(HexColor("#13231C")); c.setFont("B", 20); c.drawString(50, h-90, tur)
    c.setFont("N", 11); y = h-118
    for e, v in [("Firma", f"{firma} (kurgusal), {sehir}"),("İlgili soru", f"{kod} · {konu}"),("Sürüm", f"v{no}"),("Düzenleme tarihi", tr(tarih)),("Geçerlilik bitişi", tr(gecer))]:
        c.setFont("B", 10); c.drawString(50, y, e); c.setFont("N", 10); c.drawString(170, y, v); y -= 19
    y -= 14; c.setStrokeColor(HexColor("#C9D3CE")); c.line(50, y+8, w-50, y+8); y -= 16
    if birim:
        c.setFont("B", 10); c.drawString(50, y, "Ay (2025)"); c.drawRightString(230, y, f"Miktar ({birim})"); y -= 18; top = 0
        taban = {"kWh": 8200, "kg": 640, "m³": 95, "tCO2e": 5}[birim]
        for a in AYLAR[:ay]:
            v = round(taban*random.uniform(.8, 1.2), 1 if birim == "tCO2e" else None) ; top += v
            c.setFont("N", 10); c.drawString(50, y, a); c.drawRightString(230, y, f"{v:,}".replace(",", ".") if birim != "tCO2e" else f"{v}".replace(".", ","))
            c.setFillColor(HexColor("#0B6B4F")); c.rect(250, y-1, 220*v/(taban*1.2), 9, fill=1, stroke=0); c.setFillColor(HexColor("#13231C")); y -= 18
        c.setFont("B", 10); c.drawString(50, y-4, "Toplam"); c.drawRightString(230, y-4, f"{top:,.0f}".replace(",", ".") if birim != "tCO2e" else f"{top:.1f}".replace(".", ","))
    else:
        c.setFont("N", 11)
        for s in METIN[kod]: c.drawString(50, y, s); y -= 22
    if no > 1: c.setFont("N", 9); c.drawString(50, 90, "Bu sürüm, inceleme notu üzerine güncellenmiştir.")
    c.setFont("N", 8); c.setFillColor(HexColor("#5B6B63")); c.drawString(50, 50, "P41 · Tedarikçi Sürdürülebilirlik Kanıt Portalı · ders prototipi için üretilmiştir"); c.save()
def ana():
    shutil.rmtree(CIKTI, ignore_errors=True); CIKTI.mkdir()
    kurumlar=[{"id":"alici","ad":"Örnek Alıcı Sanayi A.Ş.","sehir":"Konya","ulke":"Türkiye","pilot":"A","aciklama":"Alıcı firma"}]
    anketler, beyanlar, belgeler, incelemeler = [], [], [], []
    hayir={"metal":["S02"],"ambalaj":["S03","S04"],"elektrik":["S02","S08"],"plastica":["S08"],"tessile":["S02","S04"]}
    kanitsiz={"ambalaj":["S06","S10"]}; gecmis={"elektrik":["S01"]}; iki={"plastica":["S05","S07"]}
    bekle={"plastica":["S07"],"tessile":["S03","S05","S06","S07","S08","S10"]}
    for fid, ad, sehir, ulke, pilot, acik in FIRMALAR:
        kurumlar.append(dict(id=fid,ad=ad,sehir=sehir,ulke=ulke,pilot=pilot,aciklama=acik))
        an=f"{fid}-2026"; anketler.append(dict(id=an,tedarikciId=fid,donem="2026",durum="Teslim edildi"))
        for q in SORULAR:
            kod=q[0]; b=dict(id=f"{an}-{kod}",anketId=an,soruKodu=kod,yanit="Evet",durum="Onaylandı",belgeId=None,surumNo=None)
            def karar(no,k,g,z): incelemeler.append(dict(beyanId=b["id"],surumNo=no,karar=k,gerekce=g,inceleyen="Deniz Uzman",zaman=z))
            if kod in hayir[fid]: b.update(yanit="Hayır",durum="Hayır beyanı")
            elif kod in kanitsiz.get(fid,[]): b.update(durum="İncelemede")
            else:
                bid=f"{fid}-{kod.lower()}"; sur=[]
                for no in range(1, 3 if kod in iki.get(fid,[]) else 2):
                    t, g = ("2025-06-30","2026-06-30") if kod in gecmis.get(fid,[]) else (("2026-01-20","2027-12-31") if no==1 else ("2026-12-04","2027-12-31"))
                    dosya=f"{bid}-v{no}.pdf"; pdf(CIKTI/dosya, ad, sehir, q, no, t, g, 6 if no==1 and kod in iki.get(fid,[]) else 12); v=(CIKTI/dosya).read_bytes()
                    sur.append(dict(no=no,dosyaAdi=dosya,kaynak="ornek",sha256=hashlib.sha256(v).hexdigest(),boyut=len(v),duzenlemeTarihi=t,gecerlilik=g))
                belgeler.append(dict(id=bid,kurumId=fid,tur=q[3],duzenleyen=ad,surumler=sur)); b.update(belgeId=bid,surumNo=len(sur))
                if len(sur)==2: karar(1,"Geri gönderildi","Belgede yılın tamamı yok, güncel sürüm gerekli.","2026-12-02T09:30:00.000Z")
                if kod in gecmis.get(fid,[]): b["durum"]="Geri gönderildi"; karar(1,"Geri gönderildi","Belgenin süresi 30.06.2026 tarihinde dolmuş.","2026-12-08T10:15:00.000Z")
                elif kod in bekle.get(fid,[]): b["durum"]="İncelemede"
                else: karar(len(sur),"Onaylandı","","2026-12-09T11:00:00.000Z")
            beyanlar.append(b)
    veri=dict(sorular=[dict(kod=a,konu=b,metin=c,kanit=d) for a,b,c,d,_ in SORULAR],kurumlar=kurumlar,anketler=anketler,beyanlar=beyanlar,belgeler=belgeler,incelemeler=incelemeler)
    (KOK/"lib/ornek-veri.json").write_text(json.dumps(veri,ensure_ascii=False,indent=1),encoding="utf-8")
    print(len(beyanlar),"beyan,",len(list(CIKTI.glob("*.pdf"))),"PDF")
ana()
