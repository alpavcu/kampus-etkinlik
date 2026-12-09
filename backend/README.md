# Kampüs Etkinlikleri — Backend REST API (Sprint 10: Kayıt, Giriş ve JWT)

**Öğrenci Bilgileri:**
- **Ad Soyad:** Alp Avcu
- **Öğrenci Numarası:** `21210327744`
- **Port:** `3000` (ortam değişkeni `PORT` üzerinden okunur)
- **Base URL:** `http://localhost:3000`
- **Veritabanı:** MongoDB (Mongoose ODM)

---

## 1. REST API Sözleşmesi

| METHOD | ENDPOINT | YETKİ | AMAÇ | BAŞARI | HATA | DURUM |
|---|---|---|---|---|---|---|
| GET | `/health` | Açık | Sunucu sağlık kontrolü ve öğrenci no | 200 | — | Çalışıyor |
| POST | `/auth/register` | Açık | Yeni kullanıcı kaydı (bcryptjs hash) | 201 | 400, 409 | Çalışıyor |
| POST | `/auth/login` | Açık | Kullanıcı girişi ve JWT token üretimi | 200 | 400, 401 | Çalışıyor |
| GET | `/auth/me` | JWT (Bearer) | Aktif token sahibinin profil bilgisi | 200 | 401 | Çalışıyor |
| GET | `/events` | Açık | Tüm liste (opsiyonel `?search=` ve `?category=`) | 200 | 500 | Çalışıyor |
| GET | `/events/upcoming` | Açık | Yaklaşan etkinlikler (tarih ve saate göre sıralı) | 200 | 500 | Çalışıyor |
| GET | `/events/:id` | Açık | Tek etkinlik detayı (MongoDB `_id`) | 200 | 404, 500 | Çalışıyor |
| POST | `/events` | JWT (Bearer) | Yeni etkinlik oluşturma (`owner` token'dan gelir) | 201 | 400, 401 | Çalışıyor |
| PATCH | `/events/:id` | JWT + Owner | Etkinlik kısmi güncelleme (sadece sahibi) | 200 | 400, 401, 403, 404 | Çalışıyor |
| DELETE | `/events/:id` | JWT + Owner | Etkinlik silme (sadece sahibi, gövdesiz 204) | 204 | 401, 403, 404 | Çalışıyor |

### HTTP Durum Kodları
- **200 OK:** İstek başarılı, güncel veri döndürüldü.
- **201 Created:** Yeni kullanıcı veya etkinlik oluşturuldu.
- **204 No Content:** Etkinlik başarıyla silindi, yanıt gövdesi boş (`res.status(204).end()`).
- **400 Bad Request:** Geçersiz veri, eksik alan, kısa parola, geçersiz tarih biçimi, boş PATCH gövdesi veya korunan alanların (`_id`, `owner`, `createdAt`, `updatedAt`, `__v`) değiştirilme girişimi.
- **401 Unauthorized:** Token eksik, `Bearer <token>` biçimi bozuk, imza/algoritma geçersiz, süresi dolmuş veya yanlış e-posta/parola.
- **403 Forbidden:** Kimlik doğrulanmış ancak kullanıcı ilgili etkinliğin sahibi (`owner`) değil.
- **404 Not Found:** İstenen etkinlik/ID bulunamadı veya geçersiz ObjectId formatı.
- **409 Conflict:** Aynı (normalize edilmiş) e-posta ile tekrar kayıt girişimi.
- **500 Internal Server Error:** Sunucu kaynaklı beklenmeyen hata (`Server error`).

---

## 2. Veri Modelleri

### `User` (`src/models/user-model.js`)
- `name`: String, zorunlu, trim
- `email`: String, zorunlu, unique index, lowercase, trim
- `passwordHash`: String, zorunlu, `select: false` (bcryptjs ile tuzlu hash, `toJSON` ile dışarı sızdırılmaz)
- `timestamps: true`

### `Event` (`src/models/event-model.js`)
- `title`, `category` (`Seminer`, `Atölye`, `Söyleşi`, `Yarışma`), `capacity`, `date` (UTC `Date` + `GG-AA-YYYY` getter/setter), `time`, `location`, `description`
- `owner`: `mongoose.Schema.Types.ObjectId`, `ref: "User"`, zorunlu

---

## 3. Kurulum ve Çalıştırma

Gereksinim: Node.js (v18+) ve MongoDB (Yerel veya MongoDB Atlas)

```bash
# Backend klasörüne geçin
cd backend

# Bağımlılıkları yükleyin (express, mongoose, bcryptjs, jsonwebtoken, dotenv, cors)
npm install

# .env dosyasını oluşturun (.env.example şablonundan)
cp .env.example .env
# .env içinde MONGODB_URI, CORS_ORIGIN=http://localhost:5173 ve güçlü bir JWT_SECRET + JWT_EXPIRES_IN=1h tanımlayın

# Başlangıç verilerini (1 seed kullanıcısı + 6 etkinlik) yükleyin
npm run seed

# Geliştirme modunda başlatın (Node.js watch mode)
npm run dev

# veya normal başlatın
npm start
```

> Not: `JWT_SECRET` veya `JWT_EXPIRES_IN` tanımlı değilse sunucu varsayılan/yedek anahtar kullanmaz ve güvenlik gereği hata vererek durur.

---

## 4. Test Koleksiyonları ve Newman

- **Sprint 9 Koleksiyonu (Arşiv):** `backend/requests/kampus-api.json` ve `backend/requests/run-results.json`
- **Sprint 10 Koleksiyonu:** `backend/requests/kampus-api-sprint10.json`

```bash
# Sunucu (npm run dev) açıkken Sprint 10 testlerini çalıştırın:
newman run requests/kampus-api-sprint10.json
```
