# -*- coding: utf-8 -*-
"""
Statik siteyi günceller.

  python guncelle.py          modelleri tarar, siteyi yeniler
  python guncelle.py --sun    siteyi bu bilgisayarda açar (baslat.bat bunu kullanır)

Ana klasördeki araç klasörleri yalnızca okunur. Yazılan her şey statiksite içindedir.
Ek paket gerekmez. Araç resimleri için Chrome, Brave veya Edge kullanılır.
"""
import hashlib
import json
import os
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import unicodedata
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

SITE = Path(__file__).resolve().parent
KAYNAK = SITE.parent
MODELLER = SITE / "modeller"
RESIMLER = SITE / "resimler"
VERI = SITE / "veri.js"
VERI_BASI = "window.FILO = "

# Araç klasörü olmayan ana klasörler
ATLANAN_ANA = {"araçlar", "arka planlar", "yedekler", SITE.name.lower()}
# Bir aracın içinde GLB aranmayacak klasörler
ATLANAN_ALT = {"eski sürüm", "obj", "scriptler", "referans", "fotoğraflar", "textures"}
YAKITLAR = ["Dizel", "CNG", "Elektrik", "Hibrit", "Hidrojen"]
# Klasör adındaki yazım hatalarının sitede görünen hali
DUZELTMELER = {"Panaroma": "Panorama"}
# Her model için iki resim: yandan (masaüstü galerisi) ve çapraz (telefon galerisi)
RESIM_EKLERI = {"resim": "", "capraz": "--capraz"}
PORT = 8137


# --------------------------------------------------------------------------- metin
def duz(s):
    return unicodedata.normalize("NFC", s)


def kucuk(s):
    return duz(s).replace("İ", "i").replace("I", "ı").lower() if re.search("[İı]", duz(s)) else duz(s).lower()


def kod_yap(s):
    s = duz(s).replace("ı", "i").replace("İ", "I").replace("+", " plus")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s.replace("'", "")).strip("-")


def ad_coz(klasor):
    """'BMC Procity CNG 12 Metre' -> marka, ad, yakıt, uzunluk"""
    ad = duz(klasor)
    for yanlis, dogru in DUZELTMELER.items():
        ad = ad.replace(yanlis, dogru)
    uzunluk = yakit = None
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*(?:metre|m)\b", ad, re.I)
    if m:
        uzunluk = float(m[1].replace(",", "."))
        ad = ad[:m.start()] + ad[m.end():]
    for y in YAKITLAR:
        yeni = re.sub(rf"\b{y}\b", "", ad, flags=re.I)
        if yeni != ad:
            yakit, ad = y, yeni
            break
    ad = " ".join(ad.split())
    marka, _, kalan = ad.partition(" ")
    return marka, kalan or marka, yakit, uzunluk


# --------------------------------------------------------------------------- GLB
def glb_oku(yol):
    """GLB başlığından dış ölçüleri (en, yükseklik, boy) ve üçgen sayısını okur."""
    with open(yol, "rb") as f:
        bas = f.read(20)
        if len(bas) < 20 or bas[:4] != b"glTF":
            raise ValueError("geçerli bir GLB dosyası değil")
        if struct.unpack("<I", bas[8:12])[0] != os.path.getsize(yol):
            raise ValueError("dosya eksik, dışa aktarma yarım kalmış olabilir")
        j = json.loads(f.read(struct.unpack("<I", bas[12:16])[0]))
    enaz, encok, ucgen = [1e9] * 3, [-1e9] * 3, 0
    for ag in j.get("meshes", []):
        for p in ag["primitives"]:
            a = j["accessors"][p["attributes"]["POSITION"]]
            enaz = [min(x, y) for x, y in zip(enaz, a["min"])]
            encok = [max(x, y) for x, y in zip(encok, a["max"])]
            ucgen += (j["accessors"][p["indices"]]["count"] if "indices" in p else a["count"]) // 3
    if not ucgen:
        raise ValueError("içinde model yok")
    return [round(b - a, 2) for a, b in zip(enaz, encok)], ucgen


def ozet(yol):
    with open(yol, "rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()[:10]


# --------------------------------------------------------------------------- tarama
def glb_bul(arac):
    bulunan = []
    for kok, altlar, dosyalar in os.walk(arac):
        altlar[:] = sorted(a for a in altlar if kucuk(a) not in ATLANAN_ALT and duz(a).lower() not in ATLANAN_ALT)
        bulunan += [Path(kok) / d for d in sorted(dosyalar) if d.lower().endswith(".glb")]
    return bulunan


def tara(uyarilar):
    kategoriler, kullanilan = [], set()
    for ana in sorted(p for p in KAYNAK.iterdir() if p.is_dir()):
        if duz(ana.name).lower() in ATLANAN_ANA or ana.name.startswith("."):
            continue
        araclar = []
        for klasor in sorted(p for p in ana.iterdir() if p.is_dir()):
            glbler = glb_bul(klasor)
            if not glbler and not (klasor / "referans").is_dir():
                continue
            marka, ad, yakit, uzunluk = ad_coz(klasor.name)
            kod = kod_yap(klasor.name)
            if kod in kullanilan:
                kod = f"{kod_yap(ana.name)}-{kod}"
            kullanilan.add(kod)
            varyantlar = []
            klasorler = [g.parent for g in glbler]
            for g in glbler:
                parcalar = [duz(p) for p in g.parent.relative_to(klasor).parts]
                vad = " / ".join(parcalar) or "Standart"
                if klasorler.count(g.parent) > 1:
                    vad = duz(g.stem).replace("_", " ")
                try:
                    olcu, ucgen = glb_oku(g)
                except (ValueError, KeyError, OSError, struct.error) as e:
                    uyarilar.append(f"{g.relative_to(KAYNAK)}: atlandı, {e}")
                    continue
                varyantlar.append({"ad": vad, "kod": f"{kod}--{kod_yap(vad)}", "olcu": olcu,
                                   "ucgen": ucgen, "_yol": g})
            # Klasörün kendisindeki model her zaman ilk sırada
            varyantlar.sort(key=lambda v: v["ad"] != "Standart")
            if uzunluk and varyantlar and abs(varyantlar[0]["olcu"][2] / uzunluk - 1) > 0.05:
                uyarilar.append(f"{duz(klasor.name)}: klasör adı {uzunluk:g} m, model {varyantlar[0]['olcu'][2]:g} m")
            araclar.append({"kod": kod, "marka": marka, "ad": ad, "yakit": yakit,
                            "uzunluk": uzunluk or (varyantlar[0]["olcu"][2] if varyantlar else None),
                            "varyantlar": varyantlar})
        if araclar:
            kategoriler.append({"kod": kod_yap(ana.name), "ad": duz(ana.name), "araclar": araclar})
    return kategoriler


def eski_veri():
    try:
        return json.loads(VERI.read_text("utf-8")[len(VERI_BASI):].rstrip().rstrip(";"))
    except (OSError, ValueError):
        return {"kategoriler": []}


# --------------------------------------------------------------------------- sunucu
class Sunucu(SimpleHTTPRequestHandler):
    # Windows kayıt defteri .js türünü bozabildiği için türler burada sabit.
    extensions_map = {"": "application/octet-stream", ".html": "text/html; charset=utf-8",
                      ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
                      ".json": "application/json", ".webp": "image/webp", ".svg": "image/svg+xml",
                      ".woff2": "font/woff2", ".glb": "model/gltf-binary", ".txt": "text/plain; charset=utf-8"}

    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(SITE), **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, *a):
        pass


class SessizHTTP(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = False

    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], ConnectionError):   # sekme kapanınca oluşan kopmalar
            super().handle_error(request, client_address)


def tarayici_bul():
    kokler = [os.environ.get(k) for k in ("ProgramFiles", "ProgramFiles(x86)", "LocalAppData")]
    for alt in (r"Google\Chrome\Application\chrome.exe", r"BraveSoftware\Brave-Browser\Application\brave.exe",
                r"Microsoft\Edge\Application\msedge.exe"):
        for k in kokler:
            if k and (Path(k) / alt).is_file():
                return str(Path(k) / alt)
    for ad in ("google-chrome", "chromium", "brave-browser", "microsoft-edge"):
        if shutil.which(ad):
            return shutil.which(ad)
    return None


def resimleri_uret(isler, uyarilar):
    tarayici = tarayici_bul()
    if not tarayici:
        uyarilar.append("Chrome, Brave veya Edge bulunamadı, araç resimleri üretilemedi")
        return
    bitti, hareket = threading.Event(), threading.Event()
    beklenen = {i["kod"] for i in isler}

    class ResimSunucusu(Sunucu):
        def do_GET(self):
            if self.path != "/__isler":
                return super().do_GET()
            govde = json.dumps(isler).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(govde)))
            self.end_headers()
            self.wfile.write(govde)

        def do_POST(self):
            govde = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            yol, _, sorgu = self.path.partition("?")
            kod = yol.removeprefix("/__resim/")
            if yol == "/__bitti":
                bitti.set()
            elif kod in beklenen:
                if sorgu == "durum=tamam" and govde[:4] == b"RIFF":
                    (RESIMLER / f"{kod}.webp").write_bytes(govde)
                    print(f"  resim   {kod}")
                else:
                    uyarilar.append(f"{kod}: resim üretilemedi, {govde[:200].decode('utf-8', 'replace')}")
            hareket.set()
            self.send_response(204)
            self.end_headers()

    http = SessizHTTP(("127.0.0.1", 0), ResimSunucusu)
    threading.Thread(target=http.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profil:
        surec = subprocess.Popen(
            [tarayici, "--headless=new", f"--user-data-dir={profil}", "--no-first-run",
             "--no-default-browser-check", "--disable-extensions", "--window-size=1800,600",
             "--force-device-scale-factor=1", "--disable-background-timer-throttling",
             f"http://127.0.0.1:{http.server_port}/araclar/resim.html"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            while not bitti.is_set():
                hareket.clear()
                if not hareket.wait(60) and not bitti.is_set():
                    uyarilar.append("Tarayıcı 60 saniye yanıt vermedi, kalan resimler üretilemedi")
                    break
        finally:
            surec.terminate()
            try:
                surec.wait(10)
            except subprocess.TimeoutExpired:
                surec.kill()
            http.shutdown()
            http.server_close()


# --------------------------------------------------------------------------- komutlar
def guncelle():
    uyarilar = []
    kategoriler = tara(uyarilar)
    varyantlar = [v for k in kategoriler for a in k["araclar"] for v in a["varyantlar"]]
    if not varyantlar:
        print(f"Hiç model bulunamadı, site değiştirilmedi. Aranan yer: {KAYNAK}")
        return 1

    MODELLER.mkdir(exist_ok=True)
    RESIMLER.mkdir(exist_ok=True)
    eski = {v["kod"]: v for k in eski_veri()["kategoriler"] for a in k["araclar"] for v in a["varyantlar"]}
    isler, yeni, degisen = [], 0, 0
    for v in varyantlar:
        kaynak, hedef = v.pop("_yol"), MODELLER / f"{v['kod']}.glb"
        v["surum"] = ozet(kaynak)
        v["glb"] = f"modeller/{v['kod']}.glb"
        if not hedef.exists() or ozet(hedef) != v["surum"]:
            print(f"  {'yenilendi' if hedef.exists() else 'eklendi  '} {v['kod']}")
            degisen, yeni = degisen + hedef.exists(), yeni + (not hedef.exists())
            gecici = hedef.with_suffix(".yeni")
            shutil.copyfile(kaynak, gecici)
            os.replace(gecici, hedef)
        for ek in RESIM_EKLERI.values():
            resim = RESIMLER / f"{v['kod']}{ek}.webp"
            if not resim.exists() or eski.get(v["kod"], {}).get("surum") != v["surum"]:
                resim.unlink(missing_ok=True)
                isler.append({"kod": v["kod"] + ek, "glb": v["glb"], "olcu": v["olcu"]})
    if isler:
        print(f"  {len(isler)} resim hazırlanıyor...")
        resimleri_uret(isler, uyarilar)
    for v in varyantlar:
        for alan, ek in RESIM_EKLERI.items():
            ad = f"{v['kod']}{ek}.webp"
            v[alan] = f"resimler/{ad}" if (RESIMLER / ad).exists() else None

    # Kaynağı silinen modeller: yalnızca bu scriptin daha önce kendi eklediği kopyalar silinir.
    silinen = set(eski) - {v["kod"] for v in varyantlar}
    for kod in silinen:
        (MODELLER / f"{kod}.glb").unlink(missing_ok=True)
        for ek in RESIM_EKLERI.values():
            (RESIMLER / f"{kod}{ek}.webp").unlink(missing_ok=True)
        print(f"  kaldırıldı {kod}")

    gecici = VERI.with_suffix(".yeni")
    gecici.write_text(VERI_BASI + json.dumps({"kategoriler": kategoriler}, ensure_ascii=False, indent=1) + ";\n", "utf-8")
    os.replace(gecici, VERI)

    print()
    for k in kategoriler:
        n = sum(len(a["varyantlar"]) for a in k["araclar"])
        bekleyen = sum(not a["varyantlar"] for a in k["araclar"])
        print(f"{k['ad']}: {len(k['araclar'])} araç, {n} model" + (f", {bekleyen} tanesi yakında" if bekleyen else ""))
    print(f"{yeni} yeni, {degisen} yenilenen, {len(silinen)} kaldırılan model.")
    for u in uyarilar:
        print(f"UYARI  {u}")
    return 0


def sun():
    try:
        http = SessizHTTP(("127.0.0.1", PORT), Sunucu)
    except OSError:
        http = SessizHTTP(("127.0.0.1", 0), Sunucu)
    adres = f"http://127.0.0.1:{http.server_port}/"
    print(f"Site açık: {adres}\nKapatmak için bu pencereyi kapatın.")
    if "--tarayici-acma" not in sys.argv:
        webbrowser.open(adres)
    try:
        http.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.exit(sun() if "--sun" in sys.argv else guncelle())
