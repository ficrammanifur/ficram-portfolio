# Portofolio Ficram Manifur Farissa

Website portofolio statis bernuansa *scrapbook* dengan animasi presentasi **GSAP + ScrollTrigger** berbasis HTML, CSS, dan JavaScript biasa untuk **GitHub Pages**.

Live URL: [https://ficrammanifur.github.io/ficram-portfolio/](https://ficrammanifur.github.io/ficram-portfolio/)

---

## Struktur Folder

```text
index.html
css/
└── style.css                     # Variabel warna, tipografi, gaya polaroid & selotip
js/
└── main.js                       # Pembaca data/projects.json, animasi GSAP & lightbox
data/
└── projects.json                 # Seluruh daftar project & path foto
assets/
├── docs/
│   └── cv_ficram_manifur_farissa.pdf
└── images/
    ├── gesture-clone-robot/
    ├── filling-machine-iot/
    ├── monkey-detection-system/
    ├── wall-follower-robot/
    ├── pastrystock-ai/
    ├── tofico-analyzer/
    ├── pakan-ayam-otomatis/
    ├── dabble-motor-control/
    ├── field-engineering/
    └── profile/
```

---

## 1. Cara Menambah Project Baru

Anda **tidak perlu mengubah `index.html`, `css/style.css`, atau `js/main.js`**.
Slide baru, variasi posisi foto (kiri, kanan, bertumpuk), warna selotip, serta tumpukan foto dibuat otomatis.

1. Siapkan foto dokumentasi di folder `assets/images/<nama-project>/` (gunakan **huruf kecil dan tanpa spasi**, contoh: `assets/images/smart-microfarm/panel.jpg`).
2. Buka `data/projects.json` dan tambahkan objek baru dengan format berikut:

```json
{
  "title": "Nama Project",
  "desc": "Penjelasan singkat tentang sistem dan tujuan project.",
  "tags": ["ESP32", "Python", "MQTT"],
  "link": "https://github.com/ficrammanifur/nama-repo",
  "images": [
    "assets/images/nama-project/foto-1.jpg",
    "assets/images/nama-project/foto-2.jpg"
  ],
  "caption": "Catatan tulisan tangan di bawah polaroid"
}
```

> Catatan:
> - `images` boleh berisi **0, 1, atau banyak foto**. Jika lebih dari 1, foto otomatis tampil bertumpuk dan bisa diklik untuk diperbesar.
> - Jika `images` dikosongkan (`[]`), bingkai polaroid kosong yang rapi akan ditampilkan sampai foto ditambahkan.
> - Opsional: Anda bisa menambahkan `"demo": "https://..."` jika ada live demo.

---

## 2. Cara Mengganti atau Menambah Foto

1. Simpan gambar baru di dalam `assets/images/<nama-project>/` dengan nama file **huruf kecil tanpa spasi** (misal `tampilan-app.png`).
2. Tambahkan path relatifnya ke array `"images"` pada project terkait di `data/projects.json`, misalnya:

```json
"images": [
  "assets/images/pastrystock-ai/tampilan-app.png"
]
```

3. Semua path wajib **relatif** (`assets/images/...`) tanpa awalan `/` agar berjalan normal di subpath GitHub Pages (`/ficram-portfolio/`).

---

## 3. Cara Mengganti Warna & Font

Seluruh warna dan font tersimpan di bagian `:root` pada `css/style.css`:
- `--bg`: `#F5F8FF`
- `--ink`: `#1E2447`
- `--accent`: `#3D6BFF`
- `--tape-yellow`: `#FFD84D`, `--tape-mint`: `#BDEBD3`, `--tape-pink`: `#FFB4C6`
- `--font-display`: `Bricolage Grotesque`, `--font-body`: `Figtree`, `--font-note`: `Caveat`

---

## 4. Cara Preview Lokal & Publish ke GitHub Pages

### Preview di Komputer Lokal
Karena `js/main.js` membaca `data/projects.json` lewat `fetch()`, buka melalui server lokal (jangan langsung double-click `file://`):
- **VS Code Live Server**: klik kanan `index.html` → **Open with Live Server**.
- Atau jalankan `npx serve .` / `python -m http.server 8080` dari folder ini.

### Publish ke GitHub Pages
1. Pastikan seluruh isi folder ini (`index.html`, `css/`, `js/`, `data/`, `assets/`, `README.md`, `DEPLOYMENT.md`, `LICENSE`) berada di **root** repositori `ficram-portfolio`.
2. Commit dan push ke branch `main`:
   ```bash
   git add .
   git commit -m "Update scrapbook portfolio"
   git push origin main
   ```
3. Di GitHub: buka **Settings → Pages** → pilih **Deploy from a branch** → Branch `main` dan folder `/ (root)` → klik **Save**.
4. Tunggu 1–2 menit lalu akses `https://ficrammanifur.github.io/ficram-portfolio/`.
