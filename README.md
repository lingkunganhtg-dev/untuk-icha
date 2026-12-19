# Happy Birthday, Icha 🎂

Website ucapan ulang tahun statis (HTML + CSS + JS). Tidak butuh build, langsung jalan di GitHub Pages.

## Cara jadi link (GitHub Pages)
1. Buat repo baru di GitHub, mis. `happy-birthday-icha` (Public).
2. Upload SEMUA isi folder ini (index.html harus ada di root, jangan di dalam subfolder).
   Via web: **Add file → Upload files**, drag semua file dan folder, lalu **Commit changes**.
3. Buka **Settings → Pages**. Di *Build and deployment* pilih **Deploy from a branch**,
   branch **main**, folder **/(root)**, lalu **Save**.
4. Tunggu 1–2 menit. Link: `https://USERNAME.github.io/happy-birthday-icha/`

## Kunci waktu (terbuka otomatis)
Kejutan terkunci dengan hitung mundur sampai `unlockAt` di CONFIG (default: 20 Desember 2026, 00.00 WIB).
- Ganti waktu: ubah `unlockAt` dan `unlockText` di `js/main.js`.
- Tes tampilan terbuka tanpa menunggu: tambahkan `?preview` di akhir link (jangan kirim link ini ke Icha).
- Jam dicocokkan dengan jam server GitHub, jadi mengubah jam HP tidak berpengaruh.
- Catatan: ini kunci tampilan saja. Orang yang paham teknis masih bisa mengintip lewat view-source.

## Yang perlu kamu ganti (semuanya di `js/main.js`, bagian CONFIG paling atas)
- `sender`: namamu
- `dateText`: tanggal ulang tahun, mis. `'20 Desember'` (kosong = disembunyikan)
- `age`: umur baru, mis. `22` (0 = disembunyikan)
- `message`: isi pesan personal
- `gallery`: daftar foto. Taruh foto di `assets/gallery/` (1.jpg, 2.jpg, ...). Kompres dulu < 300 KB.
- `wishes`: kartu doa, `finale`: kalimat penutup

## Foto utama
`assets/icha.jpg`. Ganti file ini kalau mau foto lain (nama file harus sama).

## Musik
- Default: melodi "Happy Birthday" yang dibuat langsung oleh browser (tanpa file audio).
- Mau lagu sendiri? Taruh file `assets/music.mp3`. Otomatis dipakai. (Lagu berhak cipta di repo Public bisa bermasalah.)
- Musik baru bunyi setelah tombol "Buka Kejutan" ditekan (aturan browser).

## Preview di WhatsApp
Di `index.html`, ganti `og:image` dengan URL absolut setelah deploy:
`https://USERNAME.github.io/happy-birthday-icha/assets/icha.jpg`
