[English](README.md) | [Türkçe](README.tr.md) | [Deutsch](README.de.md)

# IT Asset & Maintenance Management System

**[Canlı demoyu dene](https://ersin-simsek.github.io/it-asset-maintenance-system/)** · Cihazları inceleyin, bakım kaydı oluşturun ve parça ekleyin. Bu React demosu örnek verileri bellekte tutar. Yenileyince değişiklikler sıfırlanır. Giriş sistemi, Spring Boot API ve PostgreSQL için aşağıdaki Docker Compose adımlarını kullanın.

Mersin Üniversitesi'nin bilgi işlem biriminde İŞKUR programı kapsamında görev aldığım dönemde, cihaz teslimi, bakım ve onarım işlemlerinin kâğıt tutanaklarla takip edildiğini gözlemledim.

Bu işlemlerin bilgisayar üzerinden daha kolay takip edilebilmesi için bir web uygulaması geliştirmeye karar verdim. Uygulama sayesinde cihazlar kaydedilebiliyor, arıza ve onarım süreçleri takip edilebiliyor, geçmiş bakım kayıtları ve kullanılan yedek parçalar görüntülenebiliyor.

Bu proje, gerçek bir çalışma ortamında karşılaştığım bir ihtiyaçtan yola çıkarak hazırladığım bağımsız bir portföy projesidir. Resmî olarak kullanılmakta olan bir üniversite sistemi değildir.

![Cihaz ve bakım özetini gösteren gösterge paneli](docs/screenshots/dashboard.png)

## Uygulama ne yapıyor?

- Cihazları kaydedebilir, envanteri arayabilir, filtreleyebilir ve sıralayabilirsiniz. Durum, konum, birim ve bakım geçmişi takip edilebilir.
- Teslim bilgileri, bildirilen arıza ve öncelikle birlikte servis kaydı açabilir; teşhisi, yapılan işlemi, teknisyeni ve iade bilgisini kaydedebilirsiniz.
- Kullanılan yedek parçaları adet ve birim maliyetleriyle listeleyebilirsiniz. Gösterge paneli cihazları, açık işleri ve son hareketleri özetler.
- Arka uç; envanter numarasının (verilmişse seri numarasının) benzersizliğini denetler, geçmişi olan cihazın silinmesini engeller ve bir cihaz için yalnızca bir açık kayıt bulunmasına izin verir.

## Teknolojiler

Java 17 · Spring Boot 4.1.0 · React 19.2.8 · PostgreSQL 17 · Maven · Vite  
Sürümlerin tamamı: [Testler ve bağımlılık sürümleri](docs/testing.md)

## Proje yapısı

- `backend/` — Spring Boot API'si, servis mantığı ve testler
- `frontend/` — React sayfaları, bileşenleri, API istemcisi ve testler
- `docs/screenshots/` — uygulama ekran görüntüleri

## Teknik belgeler (İngilizce)

- [Mimari, iş akışı ve veri tabanı modeli](docs/architecture.md)
- [API belgeleri](docs/api.md)
- [Testler](docs/testing.md)

Diğer ekran görüntüleri: [cihaz envanteri](docs/screenshots/devices.png) · [servis kayıtları](docs/screenshots/service-records.png) · [servis kaydı ayrıntıları](docs/screenshots/service-record-details.png) · [yedek parçalar ve maliyet](docs/screenshots/parts-management.png) · [Swagger UI](docs/screenshots/swagger-ui.png)

## Docker Compose

Ana dizinde `.env.example` dosyasını `.env` adıyla kopyalayıp üç farklı parola belirleyin. Aşağıdaki komutu çalıştırıp http://localhost:8080 adresini açın. Görüntülemek için `viewer`, değişiklik yapmak için `editor` hesabıyla giriş yapın. Elle kurulumda aynı üç değişkeni arka uç terminalinde tanımlayın.

```bash
docker compose up --build
```

[Mevcut veritabanları ve giriş kontrolleri](docs/access.md)

## Yerelde çalıştırma

JDK 17, Node.js 24, PostgreSQL 17 ve Git gereklidir.

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

Veri tabanını, örneğin bir PostgreSQL istemcisiyle oluşturun:

```sql
CREATE DATABASE it_asset_management;
```

Yerel arka uç, `localhost:5432` üzerinden `postgres` kullanıcısıyla bağlanır. Arka uç terminalinde `DB_PASSWORD` değişkenini yerel veri tabanınızın parolasıyla ayarlayıp arka ucu başlatın:

```powershell
$env:DB_PASSWORD = "your_local_password"
cd backend
.\mvnw.cmd spring-boot:run
```

```bash
export DB_PASSWORD="your_local_password"
cd backend
chmod +x mvnw
./mvnw spring-boot:run
```

İkinci bir terminalde ön yüzü başlatın:

```bash
cd frontend
npm ci
npm run dev
```

Ön yüz `http://localhost:5173`, API `http://localhost:8080` adresinde çalışır. Hibernate başlangıçta yerel veri tabanı şemasını günceller. API sayfaları ve test komutları için [API belgelerine](docs/api.md) ve [Testler](docs/testing.md) sayfasına bakın.

[MIT lisansı](LICENSE)
