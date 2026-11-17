Project Website Community

!! Warning Note !! (wajib di baca)
1. untuk struktur folder dan file buat rapi dan terstruktur

- Step 1 (kenali tentang website) — selesai
    - website bernama amphoreus universe
    - website bertema fantasy galaxy
    - staff role ada primodial sebagai role tertinggi, titan sebagai pengerak sekaligus pembuat event/acara server, titan sebagai penegak keamanan dan keadilan server terkait rules, demigod sebagai jembatan informasi tentang peringatan/event yang akan datang/informasi seputar server
    - server didirikan Est. juni 2026

- Step 2 (desain website)
    - desain tanpa gradient atau card UI design, buat design nya tidak template atau meniru website pada umumnya atau website AI lainnya. saya ingin website dibuat tanpa terlihat seperti hasil AI. Buat website dengan sangat aestetic
    - UI/UX clean, fresh, dan tidak monoton (buat ada animasinya)
    - admin dashboard dynamic, flexible, dan memuat semua sistem yang seharusnya
    - animasi ringan untuk memperbagus desain
    - setiap page/halaman punya URL/root navigasi terpisah
    - admin dashboard dapat di akses dengan URL khusus
    - design CRUD yang bagus dan aestetic


- Step 3 (fitur website)
    - terintergrasinya informasi website dengan bot discord atau sebaliknya secara realtime
    - profile server, profile admin, bio, event, galeri, dan agenda
    - active member (tanpa bot) di server discord secara realtime
    - active active bot di server discord secara realtime
    - total member (tanpa bot) secara realtime
    - total bot secara realtime
    - news notifikasi
    - corausel yang menampilkan event event atau berita yang lagi booming
    - menu dashboard untuk mengatur event/berita mana saya yang ingin di tampilkan dalam carausel
    - CRUD dashboard untuk agenda, event, galeri, dan profile admin
    - edit bio/kata-kata admin dari dashboard
    - login Firebase Email/Password dengan route khusus
    - semua aset gambar memakai URL eksternal
    - game site (minecraft, honkai star rail, genshin impact, dll)

- Step 4 (database)
    - sinkronisasi Firestore dengan fallback local draft
    - login dashboard menggunakan akun Firebase yang tersedia
    - Firestore rules: baca publik, tulis hanya user terautentikasi
    - sinkornasikan firestore dengan bot discord

- Step 5 (special)
    - responsive layout 
    - dokumentasi setup Firebase diperbarui di README

- Step 6 (membuat bot discord)
    - bisa mendapatkan informasi tentang jumlah member yang memiliki role role yang ada di server discord
    - bisa mendapatkan informasi jumlah member (tanpa bot)
    - bisa mendapatkan informasi jumlah staff (diketahui dari yang memiliki role "GOD")
    - bisa mendapatkan informasi jumlah bot
    - bisa mendapatkan informasi channel channel yang ada (termasuk channel khusus)
    - bisa mendapatkan informasi member baru
    - post annoucement dari discord ke website
    - post annoucement di channel" yang sudah di tentukan
    - post annoucement di channel announce khusus admin
    - mengirim pesan sesuai yang sudah di tentukan
    - mengirim pesan sesuai waktu yang sudah di tentukan
    - mengirim pesan sesuai channel yang di tentukan
    - mengirim pesan dari 1 channel ke channel lainnya
    - post annoucement kenaikan pangkat member/staff
    - membuat dan mengirimkan welcome card sesuai apa yang sudah di tentukan dan di channel yang sudah di tentukan
    - menyapa member baru
    - dan tambahkan juga beberapa sistem, fitur lainnya tentang management server discord, dan konektifitas website dengan bot atau sebaliknya
    - informasi bot dan hal hal tentang bot dan fitur fitur bot bisa di manage di admin dashboard
    - admin dashboard juga bisa menjadi bot editor
- Firebase Sinkornasi
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBXC7DeIm7aqgvoseep27DP3kfcZtcEVMs",
  authDomain: "amphoreusuniverse.firebaseapp.com",
  projectId: "amphoreusuniverse",
  storageBucket: "amphoreusuniverse.firebasestorage.app",
  messagingSenderId: "1030309696709",
  appId: "1:1030309696709:web:d0f33e36b1c699e94eccac",
  measurementId: "G-T7EL47LJ3Y"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

- bot discord sinkornasi
Bot Token : MTU2Mzg1NTc3MTU2Mzk5MTA1MA.G7G59y.OoBPYhYPg-MhawtEkM9uNkbY2R19wrdxa_X4is
Client ID : 1563855771563991050
Public Key : 9c3aa89426d92e93957612f0fc57375aa6b6fcd450fd583841b2beaae451272e