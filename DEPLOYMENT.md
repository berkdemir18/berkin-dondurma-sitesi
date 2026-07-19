# Üretime hazırlık

## Ortam ve veri

- `NODE_ENV=production`, güçlü oturum çerezi ve HTTPS kullanın.
- `DATABASE_PATH` kalıcı ve yedeklenen bir diski göstermelidir.
- SQLite dosyasını ve yüklenen topluluk görsellerini günlük yedekleyin; geri yüklemeyi düzenli test edin.
- Yönetici hesabını yalnızca `npm run admin:create` ve gizli ortam değişkenleriyle oluşturun. Parolayı kaynak koduna veya `.env.example` dosyasına yazmayın.

## Güvenlik

- Ters proxy üzerinde TLS, istek boyutu sınırı ve ek hız sınırları uygulayın.
- `/api/health` uç noktasını çalışma zamanı kontrolünde kullanın.
- Topluluk fotoğrafları şu anda yalnızca HTTPS bağlantısı kabul eder. Doğrudan dosya yükleme açılacaksa MIME sihirli bayt doğrulaması, yeniden kodlama, zararlı içerik taraması, 2 MB sınırı ve ayrı nesne depolama eklenmeden üretime alınmamalıdır.
- İçerik moderasyonu kuyruğunu ve `audit_logs` tablosunu düzenli izleyin.
- Bağımlılık taraması, erişim günlükleri, veri saklama ve hesap silme politikaları dağıtımdan önce tanımlanmalıdır.

## Yayın kontrol listesi

1. `npm test` ve `npm run build` başarılı.
2. Mobil, tablet ve masaüstü temel akışları kontrol edildi.
3. Kayıt, giriş, anket, favori, değerlendirme ve yönetici yetki reddi test edildi.
4. Mutfak testi yapılmayan hiçbir tarif `tested` olarak işaretlenmedi.
5. Veritabanı yedeği ve geri dönüş paketi hazır.
