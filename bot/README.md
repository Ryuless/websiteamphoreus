# ✦ Amphoreus Sentinel Discord Bot ✦

Bot resmi komunitas **Amphoreus Universe** (Est. Juni 2026) dengan integrasi realtime dua arah ke database Firestore dan Admin Dashboard website.

## Fitur Utama

1. **Telemetri Realtime Komunitas**:
   - Menghitung jumlah warga aktif & total (tanpa bot).
   - Menghitung jumlah bot aktif & total.
   - Menghitung jumlah staff dewan (anggota dengan role `"GOD"` atau dewan Primordial/Titan).
   - Memantau saluran (channel umum, khusus, dan pengumuman admin).
   - Mengirim metrik secara otomatis ke Firestore `discord_metrics/current` sehingga selalu tertera di navbar dan beacon website.

2. **Sambut Anggota Baru (Welcome Card)**:
   - Mendeteksi saat anggota baru bergabung.
   - Mengirim kartu selamat datang bertema galaksi fantasi dengan avatar anggota, urutan kedatangan, dan piagam server.
   - Format pesan dan saluran dapat diedit langsung dari Admin Dashboard website.

3. **Manajemen Pengumuman Dua Arah**:
   - Pengumuman yang di-broadcast dari Admin Dashboard website otomatis dikirimkan oleh bot ke Discord.
   - Pengumuman yang diposting di channel Discord otomatis tersinkronisasi menjadi berita/artikel di website.

4. **Kenaikan Pangkat (Staff & Member Promotion)**:
   - Perintah `!promote @user <Role>` atau melalui panel website untuk mengumumkan promosi pangkat resmi dengan embed kosmik ke Discord dan mencatat riwayatnya ke website.

5. **Relay Saluran (Message Forwarder)**:
   - Meneruskan pesan secara otomatis dari satu saluran ke saluran lainnya sesuai konfigurasi di website.

6. **Pesan Terjadwal (Automated Scheduler)**:
   - Mengirim pengingat atau pesan otomatis pada jam-jam tertentu yang diatur dari dashboard website.

---

## Tautan Undangan Bot (Invite URL)

Gunakan tautan berikut untuk mengundang bot ke server Discord Anda:
```
https://discord.com/api/oauth2/authorize?client_id=1563855771563991050&permissions=8&scope=bot%20applications.commands
```

> **Penting di Discord Developer Portal:**
> Pastikan mengaktifkan ketiga **Privileged Gateway Intents** pada tab Bot:
> 1. `PRESENCE INTENT`
> 2. `SERVER MEMBERS INTENT`
> 3. `MESSAGE CONTENT INTENT`

---

## Cara Menjalankan Bot

1. Masuk ke direktori bot:
   ```bash
   cd bot
   ```

2. Konfigurasi file `.env` (sudah terisi otomatis dengan token resmi):
   ```env
   DISCORD_TOKEN=MTU2Mzg1NTc3MTU2Mzk5MTA1MA.G7G59y.OoBPYhYPg-MhawtEkM9uNkbY2R19wrdxa_X4is
   CLIENT_ID=1563855771563991050
   PUBLIC_KEY=9c3aa89426d92e93957612f0fc57375aa6b6fcd450fd583841b2beaae451272e
   PREFIX=!
   ```

3. Jalankan bot:
   ```bash
   npm start
   # atau untuk mode development (auto-reload):
   npm run dev
   ```

---

## Daftar Perintah Chat (Prefix: `!`)

- `!connect` : **[BARU]** Hubungkan server Discord ini secara realtime dengan website Amphoreus Universe (dicegah duplikasi; hanya dapat dijalankan 1x per server).
- `!reconnect` (atau `!resync`, `!relink`) : **[BARU]** Dapatkan dan sinkronkan ulang seluruh data server (telemetri, staff riil, pengumuman 30 hari terakhir, game realms) ke website dengan jaminan bebas duplikasi.
- `!stats` : Menampilkan laporan telemetri real-time warga (tanpa bot), bot sentinel, staff role GOD, saluran, dan status sinkronisasi.
- `!announce [#channel] <pesan>` : Siarkan pengumuman resmi ke saluran dan sinkronkan ke website.
- `!promote @user <Role Baru>` : Umumkan kenaikan pangkat anggota/staff ke Discord & website.
- `!say [#channel] <pesan>` : Kirim pesan atas nama bot di saluran tertentu.
- `!ping` : Periksa latensi bot.
- `!help` : Bantuan daftar perintah.
