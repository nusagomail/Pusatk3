#!/usr/bin/env python3
"""Ambil data resmi peraturan K3 dari JDIH (pola sama dengan repo Urusizin).

- UU, PP, Perpres: API JDIH Kementerian Sekretariat Negara (jdih.setneg.go.id), termasuk relasi dicabut/diubah.
- Peraturan dengan `url` (Peraturan Menteri Ketenagakerjaan, dan UU yang tidak ada di API JDIH Setneg seperti
  UU 1/1970): halaman detail JDIH Kemnaker. Judul harus memuat
  nomor dan tahun yang sama; status dibaca apa adanya ("Berlaku"/"Tidak Berlaku"). Relasi Permen dimuat lewat
  JavaScript di JDIH Kemnaker, jadi tidak diambil.

Membaca `data/peraturan-daftar.json`, menulis `data/peraturan.json`. Satu atau dua permintaan per peraturan, berjeda.
Situs tidak meng-hosting PDF: pengguna diarahkan ke halaman JDIH.

    python3 -I scripts/ambil_peraturan.py
"""
from __future__ import annotations

import datetime as dt
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
API = "https://jdih.setneg.go.id/api/hukumproduk/"
JEDA = 2.0
UA = "Mozilla/5.0 (pusatk3; pengambil data peraturan)"
LABEL_JENIS = {"UU": "Undang-Undang", "PP": "Peraturan Pemerintah", "PERPRES": "Peraturan Presiden"}
KECIL = {"dan", "atau", "di", "ke", "dari", "yang", "untuk", "tentang", "bagi", "pada", "dalam", "serta", "atas",
         "menjadi", "dengan", "oleh", "sebagai"}


def coba(fn, *a):
    """Situs pemerintah kadang lambat: coba sampai 3 kali dengan jeda yang makin lama."""
    for i in range(3):
        try:
            return fn(*a)
        except (TimeoutError, OSError) as e:
            if i == 2:
                raise
            print(f"  ulangi ({e})", file=sys.stderr)
            time.sleep(10 * (i + 1))


def _post(path: str, body: dict) -> dict:
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def _teks(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=90) as r:
        isi = r.read().decode("utf-8", "ignore")
    isi = re.sub(r"(?s)<(script|style).*?</\1>", " ", isi)
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", isi)))


def judul_rapi(s: str) -> str:
    """Judul JDIH Setneg ditulis kapital semua; ubah ke huruf judul tanpa mengubah kata."""
    kata = re.sub(r"\s+", " ", s).strip().lower().split(" ")
    hasil = []
    for i, k in enumerate(kata):
        bagian = "-".join(b[:1].upper() + b[1:] for b in k.split("-"))
        hasil.append(k if i and k in KECIL else bagian)
    return " ".join(hasil)


def url_setneg(jns: str, no: str, thn: str) -> str:
    return "https://jdih.setneg.go.id/detailperaturan?" + urllib.parse.urlencode({"jns": jns, "no": no, "thn": thn})


def label_relasi(htmlnya) -> list[dict]:
    if not htmlnya:
        return []
    teks = "".join(htmlnya) if isinstance(htmlnya, list) else str(htmlnya)
    hasil = []
    for m in re.finditer(r'<label[^>]*data-jns="([^"]*)"[^>]*data-no="([^"]*)"[^>]*data-thn="([^"]*)"'
                         r'[^>]*data-original-title="([^"]*)"', teks):
        jns, no, thn, tentang = m.groups()
        hasil.append({"jns": jns, "no": no, "thn": thn, "tentang": judul_rapi(html.unescape(tentang)),
                      "url": url_setneg(jns, no, thn)})
    return hasil


def ambil_setneg(e: dict) -> dict:
    jns, no, thn = e["jns"], e["no"], e["thn"]
    d = coba(_post, "detaildata", {"jns": jns, "no": no, "thn": thn, "k": ""})
    rows = d.get("row") or []
    if not rows:
        raise SystemExit(f"{jns} {no}/{thn} tidak ditemukan di JDIH Setneg")
    r = rows[0]
    relasi = {}
    kunci = {"dc": "dicabut", "dcs": "dicabut_sebagian", "dd": "diubah", "dds": "diubah_sebagian",
             "dm": "mencabut", "dms": "mencabutsebagian", "dme": "mengubah", "dmes": "mengubahsebagian"}
    if any(r.get(v) for v in kunci.values()):
        time.sleep(JEDA)
        body = {"idx": r["idperaturan"], **{k: r.get(v) or "" for k, v in kunci.items()}, "dt": ""}
        s = coba(_post, "status", body)
        for k, nama in [("dc", "dicabutOleh"), ("dcs", "dicabutSebagianOleh"), ("du", "diubahOleh"),
                        ("dus", "diubahSebagianOleh"), ("mc", "mencabut"), ("me", "mengubah")]:
            daftar = label_relasi(s.get(k))
            if daftar:
                relasi[nama] = daftar
    return {
        "id": f"{jns.lower()}-{no}-{thn}",
        "jns": jns,
        "jenis": LABEL_JENIS.get(jns, r.get("nama_jenis") or jns),
        "no": no,
        "thn": thn,
        "singkat": f"{jns if jns != 'PERPRES' else 'Perpres'} {no}/{thn}",
        "tentang": judul_rapi(r.get("tentang") or ""),
        "ditetapkan": (r.get("tgl_di") or "")[:10] or None,
        "url": url_setneg(jns, no, thn),
        "sumber": "JDIH Kementerian Sekretariat Negara",
        "relasi": relasi,
    }


def ambil_kemnaker(e: dict) -> dict:
    host = urllib.parse.urlparse(e["url"]).hostname
    if host != "jdih.kemnaker.go.id":
        raise SystemExit(f"{e['url']}: Permen hanya dari JDIH Kemnaker")
    t = coba(_teks, e["url"])
    m = re.search(r"Judul Peraturan (.+?) Tajuk Entri Utama", t)
    if not m:
        raise SystemExit(f"{e['url']}: judul tidak ditemukan")
    judul = m.group(1).strip()
    nomor = re.search(r"Nomor Peraturan (\S+) Tahun Peraturan (\d{4})", t)
    if not nomor or nomor.group(1).lstrip("0") != e["no"] or nomor.group(2) != e["thn"]:
        raise SystemExit(f"{e['url']}: nomor/tahun di halaman ({nomor.groups() if nomor else None}) bukan {e['no']}/{e['thn']}")
    jenis, tentang = re.split(r" tentang ", judul, maxsplit=1, flags=re.I)
    jenis = re.split(r" nomor ", jenis, flags=re.I)[0].strip()
    st = re.search(r"Kembali --> (?:-|\d{1,2} \w+ \d{4}) (Tidak Berlaku|Berlaku|Dicabut|Diubah)", t)
    if not st:
        raise SystemExit(f"{e['url']}: status tidak ditemukan")
    tgl = re.search(r"Tanggal Penetapan (\d{1,2} \w+ \d{4})", t)
    return {
        "id": f"permenaker-{e['no']}-{e['thn']}" if e["jns"] == "PERMEN" else f"{e['jns'].lower()}-{e['no']}-{e['thn']}",
        "jns": e["jns"],
        "jenis": jenis,
        "no": e["no"],
        "thn": e["thn"],
        "singkat": f"{'Permenaker' if e['jns'] == 'PERMEN' else e['jns']} {e['no']}/{e['thn']}",
        "tentang": tentang.strip(),
        "ditetapkan": tgl.group(1) if tgl else None,
        "url": e["url"],
        "sumber": "JDIH Kementerian Ketenagakerjaan",
        "statusSumber": st.group(1),
        "relasi": {},
    }


def main() -> None:
    daftar = json.loads((ROOT / "data/peraturan-daftar.json").read_text())["peraturan"]
    hasil = []
    for i, e in enumerate(daftar):
        if i:
            time.sleep(JEDA)
        p = ambil_kemnaker(e) if e.get("url") else ambil_setneg(e)
        p.update({"peran": e["peran"], "catatan": e.get("catatan", ""), "catatanEn": e.get("catatanEn", "")})
        rel = ", ".join(f"{k}: {', '.join(x['jns'] + ' ' + x['no'] + '/' + x['thn'] for x in v)}" for k, v in p["relasi"].items())
        print(f"{p['singkat']}: {p['tentang'][:80]} [{p.get('statusSumber', '')}]{' | ' + rel if rel else ''}", file=sys.stderr)
        hasil.append(p)
    keluar = {"diambil": dt.date.today().isoformat(), "peraturan": hasil}
    (ROOT / "data/peraturan.json").write_text(json.dumps(keluar, ensure_ascii=False, indent=1) + "\n")
    print(f"{len(hasil)} peraturan -> data/peraturan.json", file=sys.stderr)


if __name__ == "__main__":
    main()
