<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

// Ambil semua alat
$alat = $conn->query("SELECT id, nama_alat FROM alat ORDER BY nama_alat")->fetch_all(MYSQLI_ASSOC);

// Ambil semua transaksi
$transaksi = $conn->query("SELECT * FROM peminjaman ORDER BY id DESC")->fetch_all(MYSQLI_ASSOC);

echo json_encode([
    'alat' => $alat,
    'transaksi' => $transaksi
]);

$conn->close();
?>