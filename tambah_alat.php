<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] != 'ptg') {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$nama_alat = $_POST['nama_alat'] ?? '';

if (empty($nama_alat)) {
    echo json_encode(['status' => 'error', 'message' => 'Nama alat tidak boleh kosong']);
    exit;
}

$sql = "INSERT INTO alat (nama_alat, stok, status) VALUES ('$nama_alat', 1, 'Tersedia')";

if ($conn->query($sql)) {
    echo json_encode(['status' => 'success']);
} else {
    echo json_encode(['status' => 'error', 'message' => $conn->error]);
}

$conn->close();
?>