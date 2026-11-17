# ✦ Amphoreus Universe — Official Community Portal & Bot System ✦

> **"Di bawah naungan kubah galaksi abadi, setiap jiwa memiliki orbit, dan setiap bintang menyimpan legenda tak terhingga."**  
> *Didirikan Resmi: **Est. Juni 2026** • Tema: **Fantasy Galaxy***

Portal web komprehensif dan sistem bot Discord resmi untuk komunitas **Amphoreus Universe**. Dibuat dengan arsitektur modern, tata letak estetis tanpa template atau kartu generik, serta sinkronisasi realtime dua arah dengan Discord Bot dan Google Cloud Firestore.

---

## 🌌 Struktur Dewan & Hierarki Semesta

Komunitas Amphoreus Universe ditopang oleh 3 pilar kepemimpinan:

1. **✦ Primordial (Kedaulatan Tertinggi / Tingkat I)**:
   - Role tertinggi penguasa semesta Amphoreus.
   - Master architect infrastruktur server, pemegang mandat penciptaan, dan penyeimbang universal.
2. **⚝ Titan (Penggerak & Penegak Keadilan / Tingkat II)**:
   - **Titan Eventmaster & Catalyst**: Penggerak dan perancang utama event akbar, turnamen game, festival kosmik, dan agenda komunal.
   - **Titan Judicial Guardians**: Penegak keamanan dan keadilan server terkait peraturan (*rules*), penjamin ruang aman bebas toksisitas.
3. **🜚 Demigod (Jembatan Informasi / Tingkat III)**:
   - Jembatan penghubung informasi tentang peringatan, pengumuman darurat, jadwal acara mendatang, dan pemandu warga baru.
4. **Role 'GOD'**:
   - Penanda role khusus di server Discord untuk jajaran dewan kehormatan dan staff pimpinan.

---

## 🎨 Filosofi Desain (Non-Template & Editorial Astral)

Website dirancang dengan standar estetika tinggi yang membedakannya secara radikal dari template AI atau kartu generik pada umumnya:
- **Tanpa Gradien Norak & Tanpa UI Card Template**: Menggunakan bingkai astral (*astral hairline frames*), koordinat sudut, braket astrolabe, dan tipografi monolitik.
- **Kanvas Bintang Interaktif**: Latar belakang bintang hidup (*interactive starfield canvas*) dengan garis rasi konstelasi dinamis saat mouse digerakkan.
- **Tipografi Berkelas**: Kombinasi serif kosmik `Cinzel`, geometri modern `Outfit`, dan telemetri sains `JetBrains Mono`.
- **Aset Gambar Eksternal**: Seluruh aset gambar menggunakan URL eksternal beresolusi tinggi (Unsplash & Cloud CDN).

---

## 🗺️ Struktur Halaman & Navigasi Rute

Setiap fitur memiliki rute navigasi mandiri yang terstruktur rapi:

| Halaman | URL / Rute | Keterangan |
|---|---|---|
| **Beranda** | `/` | Monumental hero, carousel acara booming, telemetri live Discord beacon, intisari hierarki staff, dan gerbang realm game. |
| **Profil Server** | `/profile` | Sejarah pendirian (Est. Juni 2026), narasi bab penciptaan, piagam dasar, dan pilar keadilan semesta. |
| **Hierarki Staff** | `/staff` | Daftar dewan Primordial, Titan, Demigod, bio kutipan, tugas operasional, Discord tag, dan status role GOD. |
| **Galactic Events** | `/events` | Acara galaksi terhangat, status registrasi, filter carousel, waktu WIB, dan lokasi. |
| **Agenda Semesta** | `/agenda` | *Celestial Ephemeris*: jadwal rutin mingguan/bulanan, tuan rumah, dan sektor saluran. |
| **Galeri Astral** | `/gallery` | Arsip tangkapan teleskopik kosmik, citadel Minecraft, filter kategori, dan modal observatorium. |
| **Game Sites** | `/games` | Portal realm Minecraft (`mc.amphoreus.universe`), armada Honkai: Star Rail, dan ekspedisi Genshin Impact. |
| **Warta Semesta** | `/news` | Pengumuman resmi, artikel tersinkronisasi dari Discord, dan catatan maklumat promosi kenaikan pangkat. |
| **Gerbang Astral (Login)** | `/astral-gate/login` | Rute khusus login administrator dengan Firebase Email & Password. |
| **Konsol Kendali (Admin)** | `/astral-gate/control` | Master dashboard admin: CRUD acara, agenda, galeri, staff bio, kurator carousel, dan editor bot Discord. |

---

## 🛠️ Panduan Pengaturan Firebase (Firebase Setup)

Proyek ini telah dikonfigurasikan dengan kredensial Firebase resmi proyek `amphoreusuniverse`.

### 1. Konfigurasi Client (`src/lib/firebase.js`)
```javascript
export const firebaseConfig = {
  apiKey: "AIzaSyBXC7DeIm7aqgvoseep27DP3kfcZtcEVMs",
  authDomain: "amphoreusuniverse.firebaseapp.com",
  projectId: "amphoreusuniverse",
  storageBucket: "amphoreusuniverse.firebasestorage.app",
  messagingSenderId: "1030309696709",
  appId: "1:1030309696709:web:d0f33e36b1c699e94eccac",
  measurementId: "G-T7EL47LJ3Y"
};
```

### 2. Aturan Keamanan Firestore (`firestore.rules`)
File `firestore.rules` telah disediakan di root proyek:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Pengunjung umum dapat membaca seluruh data publik
    // Operasi tulis hanya diizinkan untuk staff yang terautentikasi
    match /{document=**} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

### 3. Struktur Koleksi Firestore
- `server_settings/profile`: Profil, lore, koordinat astrolabe, dan tautan undangan Discord.
- `discord_metrics/current`: Telemetri realtime dari bot Discord (total anggota, bot, anggota aktif, bot aktif, staff role GOD, saluran, dan role).
- `bot_settings/config`: Konfigurasi pesan welcome, saluran sambutan, pesan otomatis terjadwal, dan relay saluran.
- `events`: Dokumen acara komunitas (dengan toggle `isCarousel`).
- `agenda`: Jadwal kegiatan rutin mingguan.
- `gallery`: Dokumen arsip gambar eksternal.
- `staff`: Daftar anggota dewan, bio/kata-kata admin, dan tanggung jawab.
- `announcements`: Warta dan pengumuman dua arah.
- `discord_actions`: Antrian instruksi dari admin dashboard untuk dieksekusi bot Discord secara realtime.

---

## 🤖 Bot Discord & Integrasi Realtime (`bot/`)

Sistem bot Discord lengkap tersedia di folder `bot/`.

### Kredensial Bot Terdaftar:
- **Client ID**: `1563855771563991050`
- **Public Key**: `9c3aa89426d92e93957612f0fc57375aa6b6fcd450fd583841b2beaae451272e`
- **Tautan Undangan Bot**:
  ```
  https://discord.com/api/oauth2/authorize?client_id=1563855771563991050&permissions=8&scope=bot%20applications.commands
  ```

### Menjalankan Bot Discord:
```bash
cd bot
npm install
npm start
```

### Kemampuan Bot:
- **Telemetri Otomatis**: Menghitung member manusia, bot aktif/total, dan pemilik role `"GOD"`.
- **Welcome Card Kosmik**: Menyapa anggota baru dengan embed kartu kedatangan dan avatar.
- **Relay Pesan**: Meneruskan pesan otomatis dari saluran A ke saluran B.
- **Broadcast Pengumuman**: Menerima perintah dari Admin Dashboard dan mempostingnya ke saluran Discord.
- **Pengumuman Kenaikan Pangkat**: Menyuarakan promosi role anggota/staff langsung ke Discord.

---

## 🚀 Menjalankan Website (Frontend)

1. **Instal Dependensi**:
   ```bash
   npm install
   ```

2. **Jalankan Mode Pengembangan**:
   ```bash
   npm run dev
   ```
   Akses di peramban: `http://localhost:5173`

3. **Build untuk Produksi**:
   ```bash
   npm run build
   ```

4. **Akses Dashboard Admin**:
   Buka URL: `http://localhost:5173/astral-gate/login`  
   Masukkan email dan kata sandi Firebase Administrator.
