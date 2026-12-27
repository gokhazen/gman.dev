# 3D Araç Modelleri sitesi

**Siteyi açmak:** `baslat.bat` dosyasına çift tıklayın. Kapatmak için açılan siyah pencereyi kapatın.

**Yeni model eklemek:** GLB dosyasını araç klasörüne koyun, sonra `guncelle.bat` dosyasına çift tıklayın. Değişen modeller yenilenir, kaynağı silinen modeller siteden kalkar.

- Klasör adı `Marka Model Yakıt Uzunluk Metre` biçiminde olsun. Örnek: `Otobüsler/BMC Procity CNG 12 Metre`.
- Aracın içindeki alt klasörler görünüm seçeneği olur. Örnek: `Beyaz`, `Osmaniye Belediyesi`.
- `Eski Sürüm`, `OBJ`, `Scriptler`, `referans`, `Fotoğraflar` klasörlerindeki GLB'ler alınmaz.
- GLB'si olmayan ama `referans` klasörü olan araçlar "Yakında" diye görünür.
- Ana klasöre `Trenler` gibi yeni bir araç türü eklenirse sitede kendi sekmesi açılır.

**Yayınlamak:** Bu klasörü olduğu gibi GitHub Pages gibi bir statik barındırma hizmetine yükleyin.

`guncelle.py` ana klasördeki diğer dosyaları yalnızca okur. `veri.js`, `modeller` ve `resimler` otomatik üretilir, elle değiştirmeyin.
