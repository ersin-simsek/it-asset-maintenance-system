[English](README.md) | [Türkçe](README.tr.md) | [Deutsch](README.de.md)

# IT Asset & Maintenance Management System

Bilgi işlem cihazlarının kabulünü, bakımını, onarımını ve yedek parça takibini dijital ortama taşıyan bir web uygulaması.

## Projenin çıkış noktası

Mersin Üniversitesi bilgi işlem biriminde çalışırken cihaz teslimi ve onarım işlemlerinin kâğıt tutanaklarla takip edildiğini gözlemledim.

Bu süreçleri dijital ortama taşımak amacıyla cihaz bilgilerinin, arızaların, onarım kayıtlarının, bakım geçmişinin ve kullanılan yedek parçaların tek bir sistem üzerinden yönetilebildiği bir web uygulaması geliştirdim.

Proje, gerçek bir çalışma ortamında gözlemlediğim ihtiyaçlardan yola çıkarak hazırladığım bağımsız bir portföy uygulamasıdır.

## Özellikler

- Cihazları kaydedin, envanteri arayın, filtreleyin ve sıralayın. Durumu, konumu, sorumlu birimi ve bakım geçmişini takip edin.
- Teslim bilgileri, arıza ve öncelikle birlikte servis kaydı açın. Teşhisi, onarım işlemlerini, teknisyeni ve iade bilgilerini kaydedin.
- Yedek parça, adet, birim maliyet ve toplamları izleyin. Gösterge panelinde cihaz ve servis sayıları, öncelikler ve son işlemler yer alır.
- Arka uç envanter numarasının ve girilmişse seri numarasının benzersizliğini doğrular. Bakım geçmişi olan cihazın silinmesini ve aynı cihaz için birden fazla açık kayıt oluşmasını engeller.

## Ekran görüntüleri

![Gösterge paneli](docs/screenshots/dashboard.png)

[Cihaz envanteri](docs/screenshots/devices.png)

[Servis kayıtları](docs/screenshots/service-records.png)

[Servis kaydı ayrıntıları](docs/screenshots/service-record-details.png)

[Yedek parçalar ve maliyet](docs/screenshots/parts-management.png)

[Swagger UI](docs/screenshots/swagger-ui.png)

## Teknolojiler

- Java 17, Spring Boot 4.1.0, Spring MVC, Spring Data JPA, Jakarta Bean Validation, Maven
- PostgreSQL 17, springdoc OpenAPI 3.1.0, Swagger UI
- JavaScript, React 19.2.8, React Router 7.18.2, Vite 8.2.1, Node.js 24
- JUnit, Mockito, Vitest 4.1.10, React Testing Library, ESLint

## Uygulama mimarisi

React, REST API’ye istek gönderir. Denetleyiciler girdileri doğrular ve istekleri ilgili işlemlere yönlendirir. Servis katmanı bakım kurallarını uygular, Spring Data JPA varlıkları kalıcı hâle getirir ve PostgreSQL kayıtları saklar. API, yapılandırılmış doğrulama ve hata yanıtları döndürür.

```mermaid
flowchart LR
    UI["React"] --> API["Spring Boot REST API"]
    API --> SERVICE["Service Layer"]
    SERVICE --> JPA["Spring Data JPA"]
    JPA --> DB[("PostgreSQL")]
    API --> OPENAPI["OpenAPI / Swagger UI"]
```

## Bakım iş akışı

Tipik bir kayıt `RECEIVED` durumunda açılır, `IN_PROGRESS` veya `WAITING_FOR_PART` aşamasından sonra `COMPLETED` olur. Tamamlamak için teşhis ve yapılan işlem belirtilir. Geri teslimi kaydedince durum `RETURNED` olur. İade edilen kayıt ve parçaları salt okunur hâle gelir. Gerekçeyle yeniden açılan kayıt `COMPLETED` durumuna döner.

Cihaz kaydı tamamlanana kadar `UNDER_MAINTENANCE`, tamamlandığında veya yeniden açıldığında `REPAIRED`, iade edildiğinde `ACTIVE` durumundadır.

## Veri tabanı modeli

Envanter ve seri numarası cihaz üzerinde tutulur. Servis kaydı durum ve onarım ayrıntılarını, teslim kaydı teslim ve iade bilgilerini, parça kayıtları da adet ve birim maliyeti saklar.

```mermaid
erDiagram
    DEVICE ||--o{ SERVICE_RECORD : has
    SERVICE_RECORD ||--|| HANDOVER : contains
    SERVICE_RECORD ||--o{ SERVICE_PART : uses

    DEVICE {
        bigint id PK
        varchar inventory_number UK
        varchar serial_number UK
        varchar type
        varchar status
        varchar brand
        varchar model
        varchar department
        varchar location
        varchar responsible_person
        date purchase_date
        varchar notes
    }

    SERVICE_RECORD {
        bigint id PK
        bigint device_id FK
        varchar reported_problem
        varchar diagnosis
        varchar action_taken
        varchar technician_name
        varchar priority
        varchar status
        timestamp opened_at
        timestamp completed_at
        varchar notes
    }

    HANDOVER {
        bigint id PK
        bigint service_record_id FK
        varchar delivered_by_first_name
        varchar delivered_by_last_name
        varchar phone_number
        varchar department
        timestamp delivery_date
        varchar returned_to
        timestamp return_date
        varchar notes
        varchar return_notes
    }

    SERVICE_PART {
        bigint id PK
        bigint service_record_id FK
        varchar part_name
        integer quantity
        decimal unit_cost
        varchar description
        timestamp created_at
    }
```

## Başlangıç

JDK 17, Node.js 24, PostgreSQL 17 ve Git kurun. Depoyu klonlayın ve bir PostgreSQL istemcisiyle veri tabanını oluşturun.

```bash
git clone https://github.com/ersin-simsek/it-asset-maintenance-system.git
cd it-asset-maintenance-system
```

```sql
CREATE DATABASE it_asset_management;
```

Yerel arka uç, `localhost:5432` üzerinden `postgres` kullanıcısıyla bağlanır. Arka ucu çalıştıracağınız terminalde `DB_PASSWORD` ortam değişkenini yerel veri tabanınızın parolasıyla ayarlayın. Klonladığınız deponun kök dizininden işletim sisteminize uygun komutu çalıştırın.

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

İkinci bir terminalde depo kökünden ön yüzü başlatın.

```bash
cd frontend
npm ci
npm run dev
```

Ön yüz `http://localhost:5173`, API `http://localhost:8080` adresinde çalışır. Hibernate başlangıçta yerel veri tabanı şemasını günceller.

## API belgeleri

Etkileşimli API için `http://localhost:8080/swagger-ui.html`, OpenAPI JSON için `http://localhost:8080/v3/api-docs` adresini açın.

### API uç noktaları

| Yöntem | Uç nokta |
| --- | --- |
| `GET, POST` | `/api/devices` |
| `GET, PUT, DELETE` | `/api/devices/{id}` |
| `GET, POST` | `/api/service-records` |
| `GET, PUT` | `/api/service-records/{id}` |
| `GET` | `/api/service-records/device/{deviceId}` |
| `GET` | `/api/service-records/{id}/handover` |
| `POST` | `/api/service-records/{id}/return` |
| `POST` | `/api/service-records/{id}/reopen` |
| `GET, POST` | `/api/service-records/{serviceRecordId}/parts` |
| `PUT, DELETE` | `/api/service-records/{serviceRecordId}/parts/{servicePartId}` |

## Testler

Kaynakta 18 JUnit arka uç testi ve altı Vitest bileşen testi bulunur. GitHub Actions iki test grubunu, ESLint denetimini ve üretim derlemesini çalıştırır. [GitHub Actions](https://github.com/ersin-simsek/it-asset-maintenance-system/actions/workflows/ci.yml)

Arka uç testleri için `backend/` dizininde `./mvnw test` (Windows’ta `.\mvnw.cmd test`) komutunu çalıştırın. `frontend/` dizininde `npm ci` sonrasında `npm test`, `npm run lint` veya `npm run build` komutunu kullanın.

## Proje yapısı

- [`backend/`](backend/) · Spring Boot API’si, servis mantığı ve testler
- [`frontend/`](frontend/) · React sayfaları, bileşenleri, API istemcisi ve testler
- [`docs/screenshots/`](docs/screenshots/) · Uygulama ekran görüntüleri

[MIT lisansı](LICENSE)
