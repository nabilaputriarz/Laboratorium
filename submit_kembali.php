<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$id_pinjam = $_POST['id_pinjam'] ?? 0;
$tgl_realisasi = $_POST['tgl_realisasi'] ?? date('Y-m-d');

if ($id_pinjam == 0) {
    echo json_encode(['status' => 'error', 'message' => 'ID peminjaman tidak valid']);
    exit;
}

// Ambil data peminjaman asli
$result = $conn->query("SELECT id_user, id_alat, nama_peminjam, tgl_pinjam, tgl_kembali, keperluan 
                        FROM peminjaman WHERE id = '$id_pinjam' AND jenis = 'Peminjaman'");
$pinjam = $result->fetch_assoc();

if (!$pinjam) {
    echo json_encode(['status' => 'error', 'message' => 'Data peminjaman tidak ditemukan']);
    $conn->close();
    exit;
}

// Insert pengembalian
$sql = "INSERT INTO peminjaman (id_user, id_alat, nama_peminjam, tgl_pinjam, tgl_kembali, keperluan, status, jenis, id_referensi, tgl_realisasi) 
        VALUES ('{$pinjam['id_user']}', '{$pinjam['id_alat']}', '{$pinjam['nama_peminjam']}', '{$pinjam['tgl_pinjam']}', 
                '{$pinjam['tgl_kembali']}', '{$pinjam['keperluan']}', 'Pending', 'Pengembalian', '$id_pinjam', '$tgl_realisasi')";

if ($conn->query($sql)) {
    echo json_encode(['status' => 'success']);
} else {
    echo json_encode(['status' => 'error', 'message' => $conn->error]);
}

$conn->close();
?>