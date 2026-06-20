-- ======================================================
-- DATABASE: lab_peminjaman
-- SISTEM PEMINJAMAN ALAT LABORATORIUM (VERSI SIAP PAKAI)
-- ======================================================

CREATE DATABASE IF NOT EXISTS lab_peminjaman;
USE lab_peminjaman;

-- ======================================================
-- 1. TABEL USERS (untuk login)
-- ======================================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('mhs', 'ptg') NOT NULL DEFAULT 'mhs',
    nama_lengkap VARCHAR(100),
    no_hp VARCHAR(15),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================================================
-- 2. TABEL ALAT (master data alat lab)
-- ======================================================
CREATE TABLE IF NOT EXISTS alat (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_alat VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    stok INT DEFAULT 1,
    status ENUM('Tersedia', 'Dipinjam', 'Rusak') DEFAULT 'Tersedia',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ======================================================
-- 3. TABEL PEMINJAMAN (transaksi peminjaman & pengembalian)
-- ======================================================
CREATE TABLE IF NOT EXISTS peminjaman (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT NOT NULL,
    id_alat INT NOT NULL,
    nama_peminjam VARCHAR(100) NOT NULL,
    tgl_pinjam DATE NOT NULL,
    tgl_kembali DATE NOT NULL,
    keperluan TEXT,
    status ENUM('Pending', 'Disetujui', 'Ditolak', 'Selesai', 'Selesai (Denda)') DEFAULT 'Pending',
    jenis ENUM('Peminjaman', 'Pengembalian') NOT NULL,
    id_referensi INT NULL COMMENT 'ID peminjaman asal (untuk pengembalian)',
    tgl_realisasi DATE NULL COMMENT 'Tanggal realisasi pengembalian',
    denda INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_user) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (id_alat) REFERENCES alat(id) ON DELETE CASCADE,
    FOREIGN KEY (id_referensi) REFERENCES peminjaman(id) ON DELETE SET NULL
);

-- ======================================================
-- 4. TABEL DENDA (opsional, untuk pencatatan denda)
-- ======================================================
CREATE TABLE IF NOT EXISTS denda (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_peminjaman INT NOT NULL,
    jumlah INT NOT NULL,
    keterangan VARCHAR(255),
    status_pembayaran ENUM('Belum Bayar', 'Lunas') DEFAULT 'Belum Bayar',
    tgl_bayar DATE NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_peminjaman) REFERENCES peminjaman(id) ON DELETE CASCADE
);

-- ======================================================
-- 5. TABEL LOG_AKTIVITAS (untuk tracing)
-- ======================================================
CREATE TABLE IF NOT EXISTS log_aktivitas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT,
    aktivitas VARCHAR(255),
    detail TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (id_user) REFERENCES users(id) ON DELETE SET NULL
);

-- ======================================================
-- DATA LOGIN UTAMA (HANYA AKUN PEMBUKA)
-- ======================================================
INSERT INTO users (username, password, role, nama_lengkap) VALUES
('petugas', MD5('admin123'), 'ptg', 'Petugas Laboratorium'),
('mahasiswa', MD5('mhs123'), 'mhs', 'Akun Mahasiswa');

INSERT INTO alat (nama_alat, deskripsi, stok, status) VALUES
('Laptop ASUS', 'Laptop ASUS Core i7 RAM 8GB', 5, 'Tersedia'),
('Proyektor Epson', 'Proyektor Epson HD 3000 lumen', 2, 'Tersedia'),
('Kamera Canon', 'Kamera Canon EOS 1500D', 3, 'Tersedia'),
('Mouse Logitech', 'Mouse wireless Logitech M330', 10, 'Tersedia'),
('Keyboard Mechanical', 'Keyboard Mechanical RGB', 4, 'Tersedia'),
('Microphone Wireless', 'Mic wireless untuk presentasi', 2, 'Tersedia'),
('Tripod Kamera', 'Tripod kamera height 150cm', 3, 'Tersedia');

-- ======================================================
-- VIEW untuk memudahkan laporan
-- ======================================================

-- View laporan peminjaman lengkap
CREATE OR REPLACE VIEW v_laporan_peminjaman AS
SELECT 
    p.id AS transaksi_id,
    u.username,
    u.nama_lengkap AS nama_user,
    a.nama_alat,
    p.nama_peminjam,
    p.tgl_pinjam,
    p.tgl_kembali,
    p.keperluan,
    p.status,
    p.jenis,
    CASE 
        WHEN p.tgl_realisasi > p.tgl_kembali THEN DATEDIFF(p.tgl_realisasi, p.tgl_kembali)
        ELSE 0
    END AS telat_hari,
    p.denda
FROM peminjaman p
LEFT JOIN users u ON p.id_user = u.id
LEFT JOIN alat a ON p.id_alat = a.id
ORDER BY p.created_at DESC;

-- View dashboard statistik
CREATE OR REPLACE VIEW v_dashboard_stats AS
SELECT 
    (SELECT COUNT(*) FROM peminjaman WHERE jenis = 'Peminjaman' AND status = 'Pending') AS pending_pinjam,
    (SELECT COUNT(*) FROM peminjaman WHERE jenis = 'Pengembalian' AND status = 'Pending') AS pending_kembali,
    (SELECT COUNT(*) FROM alat WHERE status = 'Tersedia') AS alat_tersedia,
    (SELECT COUNT(*) FROM alat) AS total_alat,
    (SELECT COUNT(*) FROM peminjaman WHERE DATE(created_at) = CURDATE()) AS transaksi_hari_ini;

-- ======================================================
-- TRIGGER untuk update stok alat otomatis
-- ======================================================

-- Saat peminjaman disetujui, kurangi stok alat
DELIMITER //
CREATE TRIGGER update_stok_pinjam
AFTER UPDATE ON peminjaman
FOR EACH ROW
BEGIN
    IF NEW.status = 'Disetujui' AND OLD.status != 'Disetujui' AND NEW.jenis = 'Peminjaman' THEN
        UPDATE alat SET stok = stok - 1 WHERE id = NEW.id_alat;
    END IF;
    
    IF NEW.status = 'Selesai' AND OLD.status != 'Selesai' AND NEW.jenis = 'Pengembalian' THEN
        UPDATE alat SET stok = stok + 1 WHERE id = NEW.id_alat;
    END IF;
END//
DELIMITER ;

-- ======================================================
-- INDEX untuk optimasi query
-- ======================================================
CREATE INDEX idx_peminjaman_status ON peminjaman(status);
CREATE INDEX idx_peminjaman_jenis ON peminjaman(jenis);
CREATE INDEX idx_peminjaman_tgl ON peminjaman(tgl_pinjam, tgl_kembali);
CREATE INDEX idx_users_role ON users(role);