# MASTER SPEC — Gaple Decision Assistant

> Dokumen ini adalah **single source of truth** untuk AI coding agent. Bangun aplikasi sampai dapat dijalankan, bukan hanya membuat mockup atau scaffolding.

---

## 1. Instruksi Utama untuk AI Coding Agent

Bangun sebuah aplikasi web mobile-first bernama sementara **Gaple Assist** yang membantu pengguna mencatat permainan gaple secara real-time, memperkirakan distribusi kartu lawan berdasarkan kartu yang sudah keluar dan kejadian pass, lalu memberi rekomendasi langkah dengan estimasi peluang hasil terbaik.

Aplikasi harus:

- benar-benar berfungsi end-to-end;
- nyaman digunakan satu tangan di ponsel;
- cepat untuk memasukkan kartu;
- tetap dapat digunakan tanpa koneksi internet;
- tidak membutuhkan akun;
- tidak bergantung pada backend untuk versi pertama;
- memiliki desain yang bersih, tenang, jelas, dan tidak terlihat seperti template AI generik;
- tidak pernah menjanjikan kemenangan pasti;
- menjelaskan bahwa rekomendasi adalah estimasi berdasarkan informasi yang tersedia.

Jangan berhenti setelah membuat komponen visual. Implementasikan state permainan, validasi kartu, riwayat aksi, undo, prediksi kartu lawan, dan mesin rekomendasi dasar yang benar-benar berjalan.

---

## 2. Tujuan Produk

### Tujuan utama

Membantu pengguna mengambil keputusan lebih baik saat bermain gaple dengan cara:

1. mencatat kartu milik pengguna;
2. mencatat kartu yang dimainkan setiap pemain;
3. mencatat pemain yang pass;
4. menghitung kartu yang belum terlihat;
5. mempersempit kemungkinan kartu lawan;
6. memperkirakan peluang lawan memiliki angka tertentu;
7. merekomendasikan kartu yang sebaiknya dimainkan;
8. menilai kemungkinan mematikan giliran lawan;
9. menilai risiko kartu pengguna sendiri menjadi terkunci;
10. mengenali kondisi ketika permainan lebih menguntungkan untuk ditutup.

### Bukan tujuan produk

- Tidak menjamin kemenangan.
- Tidak mengklaim mengetahui kartu lawan secara pasti.
- Tidak menggunakan kamera pada versi pertama.
- Tidak menggunakan akun, cloud sync, atau multiplayer online.
- Tidak membuat dashboard desktop yang kemudian dipaksa menjadi mobile.
- Tidak menampilkan angka probabilitas palsu tanpa dasar perhitungan.

---

## 3. Target Pengguna dan Perangkat

### Target utama

- Pemain gaple kasual.
- Menggunakan ponsel Android atau iPhone.
- Mengoperasikan aplikasi sambil bermain.
- Membutuhkan input sangat cepat dan minim langkah.
- Lebih sering menggunakan portrait daripada landscape.
- Tidak ingin membaca instruksi panjang saat permainan sedang berlangsung.

### Prioritas perangkat

1. Ponsel 360–430 px.
2. Ponsel besar 431–520 px.
3. Tablet.
4. Desktop hanya sebagai tampilan adaptif, bukan fokus utama.

---

## 4. Aturan Dasar Permainan yang Didukung

Gunakan set domino **double-six** sebanyak 28 kartu.

Setiap kartu direpresentasikan sebagai pasangan angka:

```ts
type Tile = {
  a: number; // 0–6
  b: number; // 0–6
};
```

Normalisasi ID kartu:

```ts
function tileId(tile: Tile): string {
  const low = Math.min(tile.a, tile.b);
  const high = Math.max(tile.a, tile.b);
  return `${low}-${high}`;
}
```

Daftar kartu dibangkitkan secara programatis:

```ts
const ALL_TILES: Tile[] = [];

for (let a = 0; a <= 6; a++) {
  for (let b = a; b <= 6; b++) {
    ALL_TILES.push({ a, b });
  }
}
```

### Jumlah pemain

Dukung:

- 2 pemain;
- 3 pemain;
- 4 pemain.

Default jumlah kartu per pemain adalah 7. Kartu yang tidak dibagikan dianggap sebagai **stock tersembunyi**.

```ts
stockCount = 28 - playerCount * cardsPerPlayer;
```

Default:

- 2 pemain: 14 kartu stock;
- 3 pemain: 7 kartu stock;
- 4 pemain: 0 kartu stock.

Sediakan pengaturan lanjutan untuk jumlah kartu per pemain, tetapi jangan tampilkan pengaturan ini secara dominan.

### Informasi pass

Jika pemain pass ketika ujung papan adalah `x` dan `y`, serta aturan permainan tidak mengizinkan mengambil kartu, maka pemain tersebut tidak memiliki kartu yang mengandung `x` maupun `y` pada saat itu.

Catatan penting:

- Jika `x === y`, hanya satu angka yang menjadi constraint.
- Constraint pass harus disimpan berdasarkan waktu aksi.
- Jika aturan lokal mengizinkan mengambil kartu, constraint pass tidak boleh dianggap pasti. Versi pertama menggunakan aturan **tanpa mengambil kartu**.

---

## 5. Prinsip Produk

### 5.1 Cepat

Setiap aksi utama saat permainan harus selesai dalam maksimal:

- 1 tap jika hanya ada satu kemungkinan;
- 2 tap jika perlu memilih sisi;
- 3 tap untuk koreksi melalui undo atau edit riwayat.

### 5.2 Informasi bertahap

Jangan tampilkan semua statistik sekaligus. Tampilan utama hanya berisi:

- giliran siapa;
- ujung papan;
- kartu pengguna;
- aksi cepat;
- rekomendasi utama.

Prediksi detail dan riwayat diletakkan dalam bottom sheet.

### 5.3 Satu tangan

Kontrol penting berada di bagian bawah layar:

- kartu pengguna;
- tombol pass;
- undo;
- rekomendasi;
- tombol memasukkan aksi.

### 5.4 Jujur

Gunakan istilah:

- “estimasi”;
- “kemungkinan”;
- “berdasarkan informasi saat ini”;
- “tingkat keyakinan”.

Jangan gunakan:

- “pasti menang”;
- “kartu lawan pasti”;
- “akurasi 100%”.

---

## 6. Anti AI-Slop Design Rules

Desain harus terlihat seperti produk yang sengaja dirancang, bukan kumpulan pola UI populer.

### Dilarang

- Hero section besar dengan slogan generik.
- Gradient neon.
- Glassmorphism berlebihan.
- Blur besar di semua panel.
- Banyak kartu UI bertumpuk di dalam kartu lain.
- Semua elemen memakai radius sangat besar.
- Ikon acak pada setiap judul.
- Statistik palsu sekadar untuk memenuhi ruang.
- Ilustrasi abstrak, blob, orbit, atau bentuk dekoratif tidak relevan.
- Warna ungu-biru khas template SaaS.
- Animasi lambat yang menghambat input.
- Sidebar desktop yang diperkecil ke layar mobile.
- Hover sebagai satu-satunya cara melihat informasi.
- Tombol dengan teks panjang.
- Dashboard penuh grafik yang tidak diperlukan.
- Copywriting seperti “Revolutionize your game”.
- Placeholder lorem ipsum.
- Emoji sebagai ikon utama.
- 3D domino yang berat dan sulit dibaca.

### Wajib

- Hierarki visual jelas.
- Banyak ruang kosong yang terkontrol.
- Satu warna aksen utama.
- Kontras tinggi.
- Angka mudah dibaca.
- Tap target minimal 44×44 px, target utama 48–56 px.
- Label singkat dan langsung.
- State aktif, nonaktif, berhasil, dan salah terlihat jelas.
- Informasi kritis tidak hanya dibedakan berdasarkan warna.
- Semua aksi penting dapat dilakukan tanpa scroll panjang.

---

## 7. Design System

### 7.1 Gaya visual

Arah visual: **meja permainan modern, tenang, taktis, bukan kasino**.

Gunakan warna dasar gelap kehijauan yang mengingatkan meja permainan, tetapi tidak terlalu dekoratif.

### 7.2 Warna

Gunakan CSS variables.

```css
:root {
  --bg: #0b1210;
  --surface-1: #111a17;
  --surface-2: #17221e;
  --surface-3: #1d2a25;

  --text-primary: #f4f7f5;
  --text-secondary: #aab8b1;
  --text-muted: #718078;

  --accent: #39d39f;
  --accent-strong: #24b986;
  --accent-soft: rgba(57, 211, 159, 0.14);

  --warning: #e9b949;
  --danger: #ef6a6a;
  --info: #67a9ff;

  --tile-bg: #f4f0e7;
  --tile-text: #17201d;
  --tile-border: #d8d1c3;

  --divider: rgba(255, 255, 255, 0.08);
  --overlay: rgba(0, 0, 0, 0.54);
}
```

Tidak menggunakan gradient untuk komponen utama.

### 7.3 Tipografi

Gunakan:

- **Geist Sans** atau **Inter** untuk antarmuka;
- font tabular number untuk probabilitas dan jumlah kartu.

```css
font-variant-numeric: tabular-nums;
```

Skala:

- 12 px: metadata;
- 14 px: label sekunder;
- 16 px: teks utama;
- 18 px: tombol penting;
- 22–24 px: judul layar;
- 28–32 px: angka rekomendasi utama.

### 7.4 Radius

- kartu domino: 10–12 px;
- tombol: 12 px;
- panel: 16 px;
- bottom sheet: 20 px pada sudut atas;
- hindari radius 24–32 px pada semua elemen.

### 7.5 Bayangan

Gunakan sangat ringan.

```css
box-shadow: 0 8px 24px rgba(0, 0, 0, 0.18);
```

Domino dapat menggunakan shadow kecil agar terlihat dapat disentuh.

### 7.6 Ikon

Gunakan **Lucide Icons**.

Ikon hanya untuk:

- undo;
- settings;
- history;
- info;
- close;
- chevron;
- refresh.

Jangan memasang ikon pada setiap label.

---

## 8. Teknologi

Gunakan:

- Next.js App Router;
- TypeScript strict mode;
- Tailwind CSS;
- Zustand;
- Framer Motion;
- Lucide React;
- Web Worker untuk simulasi;
- IndexedDB melalui wrapper ringan atau localStorage untuk MVP;
- Vitest;
- React Testing Library;
- Playwright untuk alur utama;
- PWA manifest dan service worker.

Jangan gunakan backend pada versi pertama.

### Package manager

Gunakan `pnpm`.

### Perintah minimum

```bash
pnpm install
pnpm dev
pnpm test
pnpm build
```

Build harus lolos tanpa TypeScript error.

---

## 9. Struktur Navigasi

Gunakan alur linear:

```text
/                 Landing ringkas
/setup/players    Pilih jumlah pemain
/setup/hand       Pilih kartu pengguna
/setup/turn       Atur posisi dan giliran pertama
/game             Permainan berlangsung
/result           Ringkasan permainan
/settings         Pengaturan ringan
```

Jangan menggunakan navbar penuh saat permainan berlangsung.

---

## 10. Screen 1 — Landing

### Tujuan

Memulai permainan secepat mungkin.

### Isi

- Logo teks kecil: `Gaple Assist`.
- Judul: `Baca permainan. Pilih langkah terbaik.`
- Subteks maksimal dua baris.
- Tombol utama: `Mulai permainan`.
- Tombol sekunder kecil: `Lanjutkan permainan` jika ada state tersimpan.
- Link kecil: `Cara kerja`.

### Aturan desain

- Tidak ada hero image.
- Tidak ada statistik promosi.
- Tidak ada testimonial.
- Tidak ada scroll panjang.
- Seluruh isi harus muat pada satu layar ponsel normal.

---

## 11. Screen 2 — Pilih Jumlah Pemain

### Tujuan

Memilih 2, 3, atau 4 pemain dengan satu tap.

### UI

Tampilkan tiga opsi besar:

```text
2 pemain
3 pemain
4 pemain
```

Setiap opsi menampilkan informasi kecil:

```text
7 kartu per pemain
14 kartu stock
```

Setelah dipilih, tombol bawah aktif:

```text
Lanjut
```

### Interaksi

- Tap satu opsi.
- State terpilih terlihat dengan border aksen dan check kecil.
- Jangan memakai dropdown.

---

## 12. Screen 3 — Pemilihan Kartu Pengguna

Ini adalah salah satu layar paling penting.

### Tujuan

Memilih kartu awal secepat mungkin hanya dengan tap.

### Header sticky

```text
Pilih kartu Anda
0 / 7
```

Tambahkan progress bar tipis.

### Grid kartu

Tampilkan seluruh 28 kartu dalam grid empat kolom pada ponsel.

Aturan:

- semua kartu selalu berada pada posisi tetap;
- memilih kartu tidak mengubah urutan grid;
- satu tap memilih;
- tap ulang membatalkan;
- kartu terpilih memiliki border aksen, background sedikit berubah, dan check kecil;
- ketika batas tercapai, kartu lain meredup tetapi kartu terpilih tetap dapat dibatalkan;
- gunakan haptic feedback ringan jika tersedia;
- jangan membuka modal;
- jangan meminta konfirmasi per kartu.

### Tray kartu terpilih

Di atas sticky footer, tampilkan horizontal scroll kartu terpilih.

```text
Kartu dipilih
[6|6] [6|4] [4|3] ...
```

### Sticky footer

```text
Batalkan terakhir        Hapus semua
Mulai permainan
```

- `Mulai permainan` aktif hanya jika jumlah kartu tepat.
- `Batalkan terakhir` menghapus pilihan terakhir.
- `Hapus semua` harus meminta konfirmasi ringan hanya jika sudah ada minimal 3 kartu.

### Optimasi input

- tidak ada animasi lebih dari 120 ms;
- tidak ada layout shift;
- area tap domino minimal 64×48 px;
- angka kecil dapat ditampilkan pada sudut untuk membantu identifikasi;
- balak diberi marker teks kecil `BALAK`, bukan warna khusus yang terlalu kuat.

---

## 13. Komponen Domino

Buat komponen reusable:

```ts
type DominoTileProps = {
  tile: Tile;
  orientation?: "horizontal" | "vertical";
  selected?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  showNumericLabel?: boolean;
};
```

### Visual

- background krem terang;
- titik domino berwarna gelap;
- divider tengah tipis;
- rasio horizontal sekitar 1.75:1;
- tidak menggunakan gambar eksternal;
- render titik menggunakan CSS grid atau SVG sederhana;
- aksesibilitas memakai `aria-label="Kartu 4-6"`.

### Pola titik

Buat mapping posisi titik untuk angka 0–6.

Jangan hanya menampilkan `4 | 6` sebagai visual utama. Angka kecil boleh tetap ada sebagai bantuan.

---

## 14. Screen 4 — Pengaturan Posisi dan Giliran

### Tujuan

Menentukan:

- posisi pengguna;
- urutan pemain;
- pemain pertama;
- arah giliran.

### Default

- pengguna selalu ditampilkan di bawah;
- arah searah jarum jam;
- pemain diberi nama `Anda`, `Pemain 2`, `Pemain 3`, `Pemain 4`.

### UI

Tampilkan diagram kursi sederhana, bukan formulir panjang.

Pengguna cukup:

1. memilih pemain pertama;
2. memilih arah giliran jika perlu;
3. menekan `Mulai`.

Sediakan rename pemain sebagai opsi sekunder, bukan langkah wajib.

---

## 15. Screen 5 — Permainan Berlangsung

Ini adalah layar utama aplikasi.

### Layout mobile portrait

```text
Top bar
Status pemain lawan
Area papan
Status ujung
Rekomendasi ringkas
Kartu pengguna
Bottom action bar
```

### Top bar

Isi:

- nama aplikasi kecil;
- indikator ronde;
- tombol undo;
- tombol menu.

Jangan gunakan header tinggi.

### Status pemain lawan

Tampilkan pemain di sekeliling papan secara ringkas.

Setiap pemain menampilkan:

- nama;
- jumlah kartu tersisa;
- indikator giliran;
- label `PASS terakhir` jika relevan;
- dot keyakinan prediksi, bukan daftar kartu panjang.

Contoh:

```text
Pemain 2
4 kartu
Tidak punya: 2, 5
```

Jangan menampilkan probabilitas kartu individu di area utama.

### Area papan

Tampilkan rangkaian kartu terakhir secara horizontal scroll.

Pada layar kecil:

- fokuskan pada 5–7 kartu terakhir;
- sediakan tombol kecil `Lihat papan`;
- jangan memaksa seluruh rangkaian mengecil.

Tampilkan ujung aktif dengan jelas:

```text
Ujung: 2 • 5
```

### Kartu pengguna

Terletak dekat bagian bawah.

- horizontal scroll;
- kartu legal tampil normal;
- kartu ilegal sedikit meredup;
- rekomendasi utama memiliki outline aksen;
- jangan menyembunyikan kartu ilegal karena pengguna tetap perlu melihat seluruh tangan;
- tap kartu rekomendasi langsung memilih langkah.

### Bottom action bar

Saat giliran pengguna:

```text
PASS
Rekomendasi
Mainkan
```

`PASS` hanya aktif jika benar-benar tidak ada kartu legal, kecuali pengaturan lokal mengizinkan pass sukarela.

Saat giliran lawan:

```text
PASS
Catat kartu keluar
```

Tombol `Catat kartu keluar` membuka bottom sheet cepat.

---

## 16. Input Aksi Lawan

### Prinsip

Saat giliran lawan, jangan tampilkan seluruh 28 kartu tanpa filter.

### Kandidat kartu

Tampilkan hanya:

- kartu yang belum terlihat;
- kartu yang cocok dengan salah satu ujung papan;
- kartu yang tidak melanggar constraint pasti untuk pemain tersebut.

Jika papan masih kosong, tampilkan seluruh kartu belum terlihat.

Kelompokkan kandidat:

```text
Cocok dengan 2
Cocok dengan 5
Cocok dengan keduanya
```

Urutkan:

1. cocok dengan kedua ujung;
2. balak;
3. angka tinggi ke rendah;
4. ID stabil.

### Interaksi

- Tap kartu.
- Jika hanya cocok pada satu sisi, langsung catat dan lanjut giliran.
- Jika cocok di kedua sisi, tampilkan pilihan sisi dalam bottom sheet mini:

```text
Pasang ke kiri — ujung 2
Pasang ke kanan — ujung 5
```

### Tombol PASS

Tombol PASS selalu terlihat jelas pada bottom sheet.

Setelah pass:

- simpan constraint angka;
- pindahkan giliran;
- tampilkan toast singkat:
  `Pemain 3 diperkirakan tidak memiliki 2 atau 5`.

Toast maksimal 2 detik dan tidak menghalangi kontrol.

---

## 17. Input Langkah Pengguna

Saat pengguna mengetuk kartu legal:

1. kartu terpilih naik sedikit;
2. tampilkan sisi tujuan jika ambigu;
3. tombol `Mainkan` aktif;
4. setelah dikonfirmasi, aksi disimpan;
5. kartu dihapus dari tangan;
6. giliran berpindah;
7. rekomendasi dihitung ulang.

Untuk mengurangi kesalahan, jangan langsung mencatat kartu pengguna hanya karena sekali tap. Gunakan:

- tap untuk memilih;
- tap `Mainkan` untuk konfirmasi.

Pengecualian: sediakan pengaturan `Mode satu tap` di settings, default nonaktif.

---

## 18. Rekomendasi Langkah

### Tampilan ringkas

Gunakan satu panel tipis, bukan kartu besar.

```text
Langkah terbaik
[6|4] ke ujung 6
Peluang hasil positif 68%
```

Tambahkan alasan singkat maksimal dua poin:

```text
• Pemain berikutnya lemah di angka 4
• Anda masih memiliki dua jalur lanjutan
```

### Detail rekomendasi

Bottom sheet `Rekomendasi` menampilkan maksimal tiga langkah.

```text
1. [6|4] → ujung kiri
   Menang: 54%
   Menang saat tertutup: 14%
   Lawan berikutnya pass: 61%
   Risiko terkunci: 12%

2. [6|6] → ujung kiri
   ...
```

Jangan menampilkan lebih dari tiga rekomendasi utama.

### Tingkat keyakinan

Tampilkan:

- rendah;
- sedang;
- tinggi.

Berdasarkan jumlah state valid yang berhasil disimulasikan dan seberapa sempit distribusi hasil.

---

## 19. Prediksi Kartu Lawan

Prediksi detail dibuka dari bottom sheet terpisah.

Untuk setiap lawan tampilkan:

- jumlah kartu tersisa;
- angka yang pasti tidak dimiliki;
- tiga kartu dengan kemungkinan tertinggi;
- tiga kartu dengan kemungkinan terendah;
- distribusi peluang per angka 0–6.

Contoh:

```text
Pemain 2 — 4 kartu

Pasti tidak memiliki
2, 5

Kemungkinan angka
0  32%
1  44%
2   0%
3  61%
4  28%
5   0%
6  73%
```

Gunakan bar horizontal sederhana. Jangan gunakan pie chart.

### Penjelasan

Tampilkan teks kecil:

`Prediksi berasal dari kartu yang belum terlihat, jumlah kartu tersisa, urutan permainan, dan kejadian pass.`

---

## 20. Riwayat dan Undo

### Riwayat

Setiap aksi disimpan:

```ts
type GameAction =
  | {
      id: string;
      type: "PLAY";
      playerId: string;
      tile: Tile;
      side: "LEFT" | "RIGHT" | "OPENING";
      timestamp: number;
    }
  | {
      id: string;
      type: "PASS";
      playerId: string;
      observedEnds: [number, number];
      timestamp: number;
    };
```

### Undo

Undo harus:

- membatalkan satu aksi terakhir;
- mengembalikan kartu ke tangan yang sesuai jika kartu pengguna;
- mengembalikan jumlah kartu lawan;
- menghitung ulang papan;
- menghitung ulang semua constraint;
- menghitung ulang rekomendasi.

Jangan mencoba mengubah state secara manual per field. Gunakan pendekatan event sourcing ringan:

```ts
state = reduceActions(initialState, actions);
```

Dengan demikian undo cukup menghapus aksi terakhir lalu melakukan reduce ulang.

### Edit riwayat

Dalam bottom sheet riwayat, setiap aksi dapat diedit atau dihapus. Setelah perubahan, state dihitung ulang dari awal.

---

## 21. State Management

Gunakan Zustand.

```ts
type Player = {
  id: string;
  name: string;
  seatIndex: number;
  isUser: boolean;
  startingCardCount: number;
};

type PassConstraint = {
  playerId: string;
  ends: number[];
  actionIndex: number;
};

type GameConfig = {
  playerCount: 2 | 3 | 4;
  cardsPerPlayer: number;
  direction: "CLOCKWISE" | "COUNTER_CLOCKWISE";
  drawRule: "NO_DRAW";
};

type GameState = {
  config: GameConfig;
  players: Player[];
  myHand: Tile[];
  initialMyHand: Tile[];
  actions: GameAction[];
  currentPlayerId: string;
  recommendation: RecommendationResult | null;
  simulationStatus: "IDLE" | "RUNNING" | "READY" | "ERROR";
};
```

Pisahkan:

- state UI;
- state domain permainan;
- hasil simulasi.

Jangan menyimpan data yang dapat diturunkan jika dapat dihitung ulang secara aman.

---

## 22. Game Engine

Buat modul domain murni tanpa dependency React.

Folder:

```text
src/domain/domino/
  tiles.ts
  board.ts
  legalMoves.ts
  reducer.ts
  constraints.ts
  scoring.ts
  simulation.ts
  types.ts
```

### Fungsi minimum

```ts
generateAllTiles()
normalizeTile(tile)
getTileId(tile)
getLegalPlacements(hand, boardEnds)
placeTile(board, tile, side)
deriveBoard(actions)
deriveRemainingTiles(initialHand, actions)
derivePlayerCardCounts(players, actions)
derivePassConstraints(actions)
validateAction(state, action)
isBlocked(state)
getPipTotal(hand)
```

### Legal placement

```ts
type LegalPlacement = {
  tile: Tile;
  side: "LEFT" | "RIGHT" | "OPENING";
  resultingEnds: [number, number];
};
```

Satu kartu dapat menghasilkan dua placement berbeda jika cocok pada kedua sisi dan menghasilkan state berbeda.

---

## 23. Mesin Prediksi

Gunakan pendekatan **constrained sampling**.

### Input

- seluruh 28 kartu;
- kartu pengguna;
- kartu yang sudah dimainkan;
- jumlah kartu tersisa tiap pemain;
- jumlah stock;
- constraint pass;
- giliran saat ini;
- ujung papan.

### Proses

1. Hitung seluruh kartu tak terlihat.
2. Acak urutan kartu.
3. Distribusikan kartu kepada lawan dan stock.
4. Pastikan jumlah kartu setiap pemain sesuai.
5. Tolak distribusi yang melanggar constraint pass.
6. Simpan distribusi valid sebagai sample.
7. Ulangi hingga jumlah sample cukup atau batas percobaan tercapai.

### Target sample

- mode cepat: 800–1.500 sample valid;
- mode normal: 3.000 sample valid;
- mode analisis: 10.000 sample valid.

Default mobile adalah mode cepat.

### Kinerja

- seluruh sampling berjalan di Web Worker;
- UI tidak boleh freeze;
- hasil sementara boleh ditampilkan setelah minimal 300 sample;
- batalkan worker sebelumnya jika state permainan berubah.

### Probabilitas kartu

```ts
P(tile belongs to player) =
  count(sample where player has tile) / validSampleCount
```

### Probabilitas angka

```ts
P(player has number n) =
  count(sample where player has at least one tile containing n)
  / validSampleCount
```

### Kondisi fallback

Jika sampling valid terlalu sedikit:

- turunkan tingkat keyakinan;
- jangan menampilkan persentase dengan dua digit desimal;
- tampilkan `Data belum cukup`;
- tetap berikan heuristic recommendation.

---

## 24. Mesin Rekomendasi

### Tahap 1 — Generate legal moves

Ambil seluruh placement legal dari tangan pengguna.

### Tahap 2 — Evaluasi per sample

Untuk setiap sample distribusi kartu:

1. terapkan kandidat langkah;
2. estimasikan respons pemain berikutnya;
3. simulasikan permainan sampai selesai atau sampai depth tertentu;
4. gunakan kebijakan lawan heuristic;
5. catat hasil.

### Kebijakan lawan heuristic

Lawan memilih langkah berdasarkan urutan:

1. menghabiskan kartu jika bisa;
2. mematikan pemain berikutnya jika estimasinya kuat;
3. mempertahankan angka yang paling banyak dimiliki;
4. mengurangi pip total;
5. memilih acak di antara langkah dengan skor sama.

### Hasil yang dicatat

```ts
type MoveMetrics = {
  directWinRate: number;
  blockedWinRate: number;
  lossRate: number;
  nextPlayerPassRate: number;
  selfLockRisk: number;
  averageRemainingPips: number;
  sampleCount: number;
};
```

### Skor akhir

Gunakan formula awal:

```ts
utility =
  directWinRate * 1.0
  + blockedWinRate * 0.85
  + nextPlayerPassRate * 0.15
  - selfLockRisk * 0.25
  - normalizedAverageRemainingPips * 0.10;
```

Semua nilai dinormalisasi 0–1.

Formula ini harus mudah diubah melalui satu konfigurasi.

### Heuristic fallback

Jika simulasi belum tersedia:

```ts
heuristicScore =
  3.0 * estimatedNextPlayerPassChance
  + 2.2 * futureMobility
  + 1.7 * controlledNumberStrength
  + 1.5 * pipReduction
  + 2.5 * favorableBlockChance
  - 2.8 * selfLockRisk;
```

---

## 25. Strategi Menutup Permainan

Deteksi permainan tertutup ketika seluruh pemain berturut-turut pass setelah langkah terakhir dan tidak ada langkah legal.

Untuk tiap sample:

- hitung pip total kartu pengguna;
- hitung pip total lawan;
- tentukan pemenang berdasarkan aturan pip terendah.

Jika pengguna memiliki peluang menang tertutup tinggi, alasan rekomendasi dapat menyebut:

`Langkah ini meningkatkan peluang permainan tertutup saat estimasi nilai kartu Anda lebih rendah.`

Jangan menyebut “tutup sekarang” jika confidence rendah.

---

## 26. Responsivitas dan Mobile UX

### Safe area

Gunakan:

```css
padding-bottom: env(safe-area-inset-bottom);
padding-top: env(safe-area-inset-top);
```

### Sticky UI

- header ringan sticky;
- bottom action bar sticky;
- jangan menutupi kartu terakhir;
- beri padding bawah konten sesuai tinggi action bar.

### Scroll

- hanya satu scroll vertikal utama;
- kartu pengguna boleh horizontal scroll;
- board boleh horizontal scroll;
- jangan membuat nested vertical scroll di layar utama.

### Keyboard

Aplikasi hampir tidak memerlukan keyboard. Rename pemain dilakukan di bottom sheet kecil.

### Landscape

Dalam landscape:

- board diperbesar;
- kartu pengguna tetap di bawah;
- panel rekomendasi dapat berada di kanan.

Portrait tetap prioritas.

---

## 27. Animasi dan Feedback

Gunakan animasi hanya untuk memperjelas perubahan state.

### Durasi

- tap state: 80–120 ms;
- bottom sheet: 180–240 ms;
- perpindahan kartu: 160–220 ms;
- toast: masuk 150 ms, tampil 1.5–2 detik.

### Diperbolehkan

- kartu terpilih naik 2–4 px;
- ring kecil pada pemain yang sedang giliran;
- progress simulasi berubah halus;
- bottom sheet spring ringan.

### Dilarang

- bounce berlebihan;
- confetti;
- loading spinner besar;
- animasi 3D;
- kartu terbang melintasi seluruh layar dengan durasi lama.

### Haptic

Gunakan `navigator.vibrate(10)` hanya jika didukung dan pengaturan haptic aktif.

---

## 28. Empty, Loading, Error, dan Offline States

### Loading simulasi

Tampilkan:

```text
Menghitung langkah…
320 / 1.000 kemungkinan
```

UI tetap dapat digunakan.

### Tidak ada langkah legal

Tampilkan:

```text
Tidak ada kartu yang dapat dimainkan.
PASS tersedia.
```

### Input tidak valid

Contoh:

```text
Kartu ini sudah tercatat keluar.
```

atau:

```text
Kartu tidak cocok dengan ujung 2 atau 5.
```

### Offline

Aplikasi harus tetap berfungsi penuh setelah pertama kali dimuat.

### Pemulihan

Simpan game state lokal setiap aksi. Jika browser ditutup, landing menampilkan:

```text
Lanjutkan permainan terakhir
```

---

## 29. Settings

Settings dibuat sederhana.

Pilihan:

- haptic on/off;
- suara on/off, default off;
- mode input satu tap on/off, default off;
- kualitas simulasi cepat/normal/analisis;
- tampilkan angka kecil pada domino on/off;
- reset semua data.

Jangan membuat halaman settings panjang.

---

## 30. Hasil Permainan

### Trigger

Permainan selesai ketika:

- pengguna atau lawan menghabiskan kartu;
- permainan tertutup;
- pengguna menekan `Akhiri permainan`.

### Isi

- pemenang;
- cara menang;
- jumlah giliran;
- jumlah pass;
- keputusan terbaik;
- keputusan paling berisiko;
- akurasi prediksi tidak perlu diklaim jika kartu lawan akhir tidak diketahui.

Tampilkan tombol:

- `Main lagi`;
- `Lihat riwayat`;
- `Kembali ke awal`.

Jangan membuat grafik berlebihan.

---

## 31. Struktur Folder

```text
src/
  app/
    page.tsx
    setup/
      players/page.tsx
      hand/page.tsx
      turn/page.tsx
    game/page.tsx
    result/page.tsx
    settings/page.tsx

  components/
    domino/
      DominoTile.tsx
      DominoGrid.tsx
      DominoHand.tsx
      DominoBoard.tsx
    game/
      PlayerBadge.tsx
      TurnIndicator.tsx
      RecommendationStrip.tsx
      RecommendationSheet.tsx
      PredictionSheet.tsx
      HistorySheet.tsx
      OpponentMoveSheet.tsx
      BottomActionBar.tsx
    ui/
      Button.tsx
      BottomSheet.tsx
      Progress.tsx
      Toast.tsx
      SegmentedControl.tsx

  domain/
    domino/
      tiles.ts
      board.ts
      legalMoves.ts
      reducer.ts
      constraints.ts
      scoring.ts
      simulation.ts
      types.ts

  workers/
    simulation.worker.ts

  store/
    gameStore.ts
    settingsStore.ts

  lib/
    storage.ts
    haptics.ts
    format.ts

  tests/
```

---

## 32. Urutan Implementasi

Kerjakan dalam urutan ini.

### Fase 1 — Domain

1. generate 28 kartu;
2. normalisasi dan ID kartu;
3. legal move engine;
4. board reducer;
5. action validation;
6. pass constraints;
7. pip total;
8. unit test.

### Fase 2 — Setup flow

1. pilih jumlah pemain;
2. pilih kartu pengguna;
3. posisi dan giliran;
4. penyimpanan setup;
5. validasi.

### Fase 3 — Live game

1. board;
2. kartu pengguna;
3. input langkah pengguna;
4. input langkah lawan;
5. pass;
6. turn rotation;
7. history;
8. undo.

### Fase 4 — Prediction

1. unseen tiles;
2. constrained sampling;
3. opponent probability;
4. Web Worker;
5. progress;
6. fallback.

### Fase 5 — Recommendation

1. heuristic;
2. simulation;
3. ranking;
4. recommendation UI;
5. explanation generator.

### Fase 6 — Polish

1. PWA;
2. offline;
3. persistence;
4. accessibility;
5. animation;
6. Playwright tests;
7. performance optimization.

---

## 33. Acceptance Criteria

Aplikasi dianggap selesai jika seluruh poin berikut terpenuhi.

### Setup

- Pengguna dapat memilih 2, 3, atau 4 pemain.
- Pengguna dapat memilih kartu dengan tap dari grid 28 kartu.
- Kartu tidak dapat dipilih dua kali.
- Jumlah pilihan tidak dapat melebihi batas.
- Undo pilihan dan hapus semua berfungsi.
- Posisi pemain dan giliran pertama dapat ditetapkan.

### Game

- Kartu legal dan ilegal terdeteksi dengan benar.
- Board ends selalu benar setelah setiap aksi.
- Input kartu lawan hanya menampilkan kartu belum terlihat.
- Input lawan difilter berdasarkan ujung papan.
- Pass menyimpan constraint.
- Giliran berpindah sesuai arah.
- Undo mengembalikan seluruh state dengan benar.
- Riwayat dapat diedit.
- State tersimpan setelah reload.

### Prediction

- Kartu pengguna dan kartu yang keluar tidak pernah muncul sebagai kartu lawan.
- Distribusi sample mengikuti jumlah kartu pemain.
- Constraint pass dipatuhi.
- Probabilitas per pemain dihitung dari sample valid.
- UI tidak freeze saat simulasi.
- Worker dibatalkan ketika state berubah.

### Recommendation

- Hanya langkah legal yang direkomendasikan.
- Langkah diurutkan berdasarkan utility.
- Tersedia heuristic fallback.
- Rekomendasi memiliki alasan singkat.
- Confidence ditampilkan.
- Tidak ada klaim kemenangan pasti.

### UI

- Berfungsi baik pada lebar 360 px.
- Tombol penting dapat dijangkau satu tangan.
- Tidak ada overflow horizontal halaman.
- Tap target minimum terpenuhi.
- Kontras teks memadai.
- Tidak ada layout shift besar saat memilih kartu.
- Tidak ada gradient dekoratif.
- Tidak ada nested dashboard cards yang berlebihan.

### Build

- `pnpm test` lolos.
- `pnpm build` lolos.
- Tidak ada TypeScript error.
- Tidak ada console error pada alur utama.

---

## 34. Test Cases Minimum

### Unit test

- total kartu adalah 28;
- semua ID unik;
- semua pasangan 0–6 tersedia;
- legal placement kiri;
- legal placement kanan;
- kartu cocok kedua sisi;
- kartu ilegal;
- opening move;
- pass constraint satu ujung sama;
- pass constraint dua ujung berbeda;
- undo action;
- blocked game;
- pip total.

### Integration test

1. Setup 4 pemain, pilih 7 kartu, mulai.
2. Lawan memainkan kartu.
3. Pengguna memainkan kartu legal.
4. Lawan pass.
5. Prediksi pemain berubah.
6. Undo menghapus pass.
7. Constraint kembali seperti semula.

### End-to-end

- mulai dari landing;
- pilih 4 pemain;
- pilih 7 kartu;
- atur giliran;
- mainkan minimal 8 aksi;
- buka rekomendasi;
- buka prediksi;
- undo;
- reload;
- lanjutkan permainan;
- akhiri permainan.

---

## 35. Demo Data

Tambahkan mode demo untuk pengembangan.

Kartu pengguna:

```ts
[
  { a: 6, b: 6 },
  { a: 4, b: 6 },
  { a: 2, b: 6 },
  { a: 3, b: 4 },
  { a: 1, b: 3 },
  { a: 0, b: 2 },
  { a: 0, b: 1 }
]
```

Aksi demo:

```ts
[
  {
    type: "PLAY",
    playerId: "p2",
    tile: { a: 3, b: 6 },
    side: "OPENING"
  },
  {
    type: "PLAY",
    playerId: "p3",
    tile: { a: 2, b: 3 },
    side: "LEFT"
  },
  {
    type: "PASS",
    playerId: "p4",
    observedEnds: [2, 6]
  }
]
```

Mode demo hanya tampil di development environment.

---

## 36. Copywriting Utama

Gunakan bahasa Indonesia yang langsung.

### Tombol

- Mulai permainan
- Lanjut
- Pilih kartu
- Mulai
- Batalkan terakhir
- Hapus semua
- Mainkan
- PASS
- Undo
- Rekomendasi
- Prediksi
- Riwayat
- Akhiri permainan
- Main lagi

### Status

- Giliran Anda
- Giliran Pemain 2
- Menghitung langkah…
- Data belum cukup
- Tidak ada kartu legal
- Kartu berhasil dicatat
- Aksi terakhir dibatalkan
- Permainan tersimpan
- Bermain offline

### Penjelasan rekomendasi

- Pemain berikutnya diperkirakan lemah pada angka {n}.
- Langkah ini mempertahankan lebih banyak jalur lanjutan.
- Risiko kartu Anda terkunci lebih rendah.
- Nilai titik yang tersisa menjadi lebih kecil.
- Peluang permainan tertutup lebih menguntungkan.
- Data masih terbatas; rekomendasi memakai strategi dasar.

---

## 37. Definition of Done

Jangan menyatakan selesai sebelum:

1. seluruh alur dapat dimainkan;
2. komponen domino tampil sebagai titik domino;
3. input awal benar-benar cepat;
4. input lawan terfilter;
5. pass memengaruhi prediksi;
6. undo benar-benar membangun ulang state;
7. simulasi berjalan di worker;
8. rekomendasi muncul;
9. aplikasi dapat dipasang sebagai PWA;
10. build production berhasil.

---

## 38. Instruksi Eksekusi Akhir untuk Coding Agent

Mulai dengan membuat project Next.js TypeScript menggunakan `pnpm`. Implementasikan domain engine dan test terlebih dahulu sebelum UI kompleks. Setelah itu bangun setup flow, live game, prediction worker, dan recommendation engine secara bertahap.

Gunakan komponen kecil, type yang ketat, fungsi domain murni, dan event-based state reconstruction. Jangan memasukkan logika permainan langsung ke dalam komponen React.

Saat harus memilih antara tampilan dekoratif dan kecepatan input, pilih kecepatan input.

Saat harus memilih antara banyak informasi dan kejelasan, pilih kejelasan.

Saat harus memilih antara probabilitas yang terlihat meyakinkan dan ketidakpastian yang jujur, pilih ketidakpastian yang jujur.

Hasil akhir harus terasa seperti alat permainan yang fokus, cepat, dan matang—bukan dashboard SaaS generik.
