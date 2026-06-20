<?php session_start(); ?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sistem Peminjaman Alat LAB</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link rel="stylesheet" href="style.css">
</head>
<body>
<div class="mobile-frame">
    <!-- HALAMAN LOGIN -->
    <div id="scr-login" class="login-container">
        <div class="login-banner">
            <i class="fa-solid fa-flask-vial"></i>
            <h1>SISTEM PEMINJAMAN dan<br>PENGEMBALIAN ALAT LAB</h1>
            <p>Kelola peminjaman dan pengembalian dengan praktis</p>
        </div>
        <div class="login-body">
            <h2>Login</h2>
            <p class="sub">Silakan masuk untuk mengakses sistem</p>
            <div class="input-group">
                <label>Username</label>
                <div class="input-wrapper">
                    <input type="text" id="username" placeholder="Masukkan username">
                </div>
            </div>
            <div class="input-group">
                <label>Password</label>
                <div class="input-wrapper">
                    <input type="password" id="password" placeholder="Masukkan password">
                </div>
            </div>
            <div class="role-box">
                <p>Login sebagai:</p>
                <div class="radio-flex">
                    <label class="radio-item"><input type="radio" name="loginRole" value="mhs" checked> Mahasiswa</label>
                    <label class="radio-item"><input type="radio" name="loginRole" value="ptg"> Petugas LAB</label>
                </div>
            </div>
            <button class="btn-block primary-pink" onclick="execLogin()">Login</button>
        </div>
    </div>

    <!-- MAIN APP (setelah login) -->
    <div id="scr-main-app" class="app-container">
        <div class="top-navbar">
            <div class="logo">Sistem Pinjam Alat LAB</div>
            <div class="user-badge" id="txt-topbar-user"></div>
        </div>
        <div class="view-scroller" id="view-scroller">
            <!-- View Mahasiswa -->
            <div id="v-mhs-dash" class="mhs-view hidden">
                <div class="welcome-section">
                    <h2>Hai Mahasiswa 👋</h2>
                    <p>Isi data berikut untuk mengajukan peminjaman alat.</p>
                </div>
                <div class="promo-banner">
                    <h3>Pesan Tiket Pinjam Alat Lebih Praktis</h3>
                    <p>Pilih alat di lab, buat pengajuan melalui app ini, lalu ambil fisiknya ke petugas lab.</p>
                </div>
                <div class="menu-grid">
                    <div class="menu-card" onclick="changeView('v-mhs-pinjam')">
                        <div class="icon-round"><i class="fa-solid fa-cart-plus"></i></div>
                        <h4>Ajukan Peminjaman</h4>
                        <p>Isi form pengajuan alat</p>
                    </div>
                    <div class="menu-card" onclick="changeView('v-mhs-kembali')">
                        <div class="icon-round"><i class="fa-solid fa-right-to-bracket"></i></div>
                        <h4>Ajukan Pengembalian</h4>
                        <p>Kembalikan alat lab</p>
                    </div>
                </div>
                <div class="section-title">Pengajuan Terbaru</div>
                <div class="flow-list" id="list-mhs-recent"></div>
            </div>

            <div id="v-mhs-pinjam" class="mhs-view hidden">
                <div class="panel-form">
                    <h3>Form Peminjaman Alat</h3>
                    <div class="form-row">
                        <label>Nama Anda</label>
                        <input type="text" id="in-mhs-nama" placeholder="Masukkan Nama Anda">
                    </div>
                    <div class="form-row">
                        <label>Pilih Alat</label>
                        <select id="in-mhs-alat"></select>
                    </div>
                    <div class="form-row">
                        <label>Tanggal Pinjam</label>
                        <input type="date" id="in-mhs-tglpinjam">
                    </div>
                    <div class="form-row">
                        <label>Tanggal Kembali</label>
                        <input type="date" id="in-mhs-tglkembali">
                    </div>
                    <div class="form-row">
                        <label>Keperluan</label>
                        <input type="text" id="in-mhs-keperluan" placeholder="Contoh: Praktikum Basis Data">
                    </div>
                    <button class="btn-block btn-maroon" onclick="submitPinjamMhs()">Simpan Pengajuan</button>
                </div>
            </div>

            <div id="v-mhs-kembali" class="mhs-view hidden">
                <div class="panel-form">
                    <h3>Form Pengembalian Alat</h3>
                    <div class="form-row">
                        <label>Pilih Transaksi Peminjaman</label>
                        <select id="in-mhs-idpinjam" onchange="fillKembaliAlatName()"></select>
                    </div>
                    <div class="form-row">
                        <label>Nama Alat</label>
                        <input type="text" id="txt-mhs-alatkembali" readonly style="background:#e2e8f0">
                    </div>
                    <div class="form-row">
                        <label>Tanggal Pengembalian</label>
                        <input type="date" id="in-mhs-tglrealisasi">
                    </div>
                    <button class="btn-block btn-maroon" onclick="submitKembaliMhs()">Kirim Pengembalian</button>
                </div>
            </div>

            <div id="v-mhs-riwayat" class="mhs-view hidden">
                <div class="section-title">Riwayat Peminjaman</div>
                <div class="flow-list" id="list-mhs-riwayat-full"></div>
            </div>

            <!-- View Petugas -->
            <div id="v-ptg-dash" class="ptg-view hidden">
                <div class="welcome-section">
                    <h2>Dashboard Petugas LAB</h2>
                    <p>Pusat kendali monitoring administrasi laboratorium</p>
                </div>
                <div class="ptg-stats">
                    <div class="stat-box">
                        <div class="num" id="stat-p-pending">0</div>
                        <div class="lbl">Peminjaman<br>Menunggu</div>
                    </div>
                    <div class="stat-box">
                        <div class="num" id="stat-k-pending">0</div>
                        <div class="lbl">Pengembalian<br>Menunggu</div>
                    </div>
                    <div class="stat-box" style="grid-column: span 2">
                        <div class="num" id="stat-total-alat">0</div>
                        <div class="lbl">Total Jenis Alat Lab Tersedia</div>
                    </div>
                </div>
                <div class="section-title">Peminjaman Menunggu Persetujuan</div>
                <div class="flow-list" id="list-ptg-req-pinjam"></div>
                <div class="section-title">Pengembalian Menunggu Konfirmasi</div>
                <div class="flow-list" id="list-ptg-req-kembali"></div>
            </div>

            <div id="v-ptg-conf-pinjam" class="ptg-view hidden">
                <div class="panel-form">
                    <h3>Konfirmasi Peminjaman</h3>
                    <div id="detail-pinjam-content"></div>
                </div>
            </div>

            <div id="v-ptg-conf-kembali" class="ptg-view hidden">
                <div class="panel-form">
                    <h3>Konfirmasi Pengembalian</h3>
                    <div id="detail-kembali-content"></div>
                    <div class="form-row">
                        <label>Kondisi Alat Saat Dikembalikan</label>
                        <div class="condition-flex">
                            <label class="radio-item"><input type="radio" name="radioKondisi" value="Baik" checked> Baik</label>
                            <label class="radio-item"><input type="radio" name="radioKondisi" value="Rusak"> Rusak / Hilang</label>
                        </div>
                    </div>
                    <div class="form-row hidden" id="row-denda-input">
                        <label>Jumlah Denda (Rp)</label>
                        <input type="number" id="in-ptg-denda" value="150000">
                    </div>
                    <button class="btn-block btn-maroon" onclick="execKonfirmasiKembali()">Konfirmasi Selesai</button>
                </div>
            </div>

            <div id="v-ptg-alat" class="ptg-view hidden">
                <div class="panel-form">
                    <h3>Tambah Alat Baru</h3>
                    <div class="form-row">
                        <label>Nama Alat</label>
                        <input type="text" id="in-ptg-nama-alat" placeholder="Contoh: Kamera Canon">
                    </div>
                    <button class="btn-block btn-maroon" onclick="tambahAlatBaru()">Simpan Alat</button>
                </div>
                <div class="section-title">Daftar Inventaris Alat</div>
                <div class="flow-list" id="list-ptg-inventaris"></div>
            </div>

            <div id="v-ptg-lap" class="ptg-view hidden">
                <div class="section-title">Laporan Semua Transaksi</div>
                <div class="flow-list" id="list-ptg-laporan"></div>
            </div>

            <!-- Result Screen -->
            <div id="v-result-screen" class="hidden">
                <div class="result-screen" id="result-box"></div>
            </div>
        </div>

        <div class="bottom-nav" id="dynamic-bottom-nav"></div>
    </div>
</div>

<script src="script.js"></script>
</body>
</html>