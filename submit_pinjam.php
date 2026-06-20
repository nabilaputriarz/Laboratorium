<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$id_user = $_SESSION['user_id'];
$id_alat = $_POST['id_alat'] ?? 0;
$nama_peminjam = $_POST['nama'] ?? '';
$tgl_pinjam = $_POST['tgl_pinjam'] ?? date('Y-m-d');
$tgl_kembali = $_POST['tgl_kembali'] ?? date('Y-m-d');
$keperluan = $_POST['keperluan'] ?? '';

if (empty($nama_peminjam) || $id_alat == 0) {
    echo json_encode(['status' => 'error', 'message' => 'Data tidak lengkap']);
    exit;
}

$sql = "INSERT INTO peminjaman (id_user, id_alat, nama_peminjam, tgl_pinjam, tgl_kembali, keperluan, status, jenis) 
        VALUES ('$id_user', '$id_alat', '$nama_peminjam', '$tgl_pinjam', '$tgl_kembali', '$keperluan', 'Pending', 'Peminjaman')";

if ($conn->query($sql)) {
    echo json_encode(['status' => 'success']);
} else {
    echo json_encode(['status' => 'error', 'message' => $conn->error]);
}

$conn->close();
?>