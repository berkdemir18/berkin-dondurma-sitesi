# Berkin Dondurma Rehberi

Frosti programlarına göre düzenlenmiş tarif kataloğu, kişisel arşiv, lezzet profili, topluluk değerlendirmeleri ve rol korumalı yönetim paneli.

## Yerelde çalıştırma

Gereksinimler: güncel Node.js ve npm.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Tarayıcıda Vite'ın terminalde gösterdiği adresi açın (varsayılan olarak `http://localhost:5173`). API varsayılan olarak `http://localhost:3001` üzerinde çalışır ve Vite tarafından yönlendirilir.

## İlk yönetici hesabı

Kodda sabit yönetici/parola yoktur. PowerShell oturumunda değişkenleri tanımlayıp komutu bir kez çalıştırın:

```powershell
$env:ADMIN_USERNAME='berk_admin'
$env:ADMIN_PASSWORD='uzun-ve-benzersiz-bir-parola'
npm run admin:create
```

Giriş yaptıktan sonra `/yonetim` adresi yalnızca `admin` rolü için açılır. Tarif test durumu güncellemeleri denetim kaydına yazılır.

## Kalite komutları

```powershell
npm test
npm run build
```

Mutfak test durumu varsayılan olarak `needs-test` değeridir. Yönetici fiziksel testi gerçekten yaptıktan sonra bunu `tested` yapmalıdır; uygulama kendiliğinden test iddiası üretmez.

Üretim notları için [DEPLOYMENT.md](./DEPLOYMENT.md) dosyasına bakın.
