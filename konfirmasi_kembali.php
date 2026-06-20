<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] != 'ptg') {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$id = $_POST['id'] ?? 0;
$kondisi = $_POST['kondisi'] ?? 'Baik';
$denda = $_POST['denda'] ?? 0;

$status = ($kondisi == 'Baik') ? 'Selesai' : 'Selesai (Denda)';

// Update status pengembalian
$sql1 = "UPDATE peminjaman SET status = '$status', denda = '$denda' WHERE id = '$id' AND jenis = 'Pengembalian'";
$conn->query($sql1);

// Ambil id_referensi
$result = $conn->query("SELECT id_referensi FROM peminjaman WHERE id = '$id'");
$ref = $result->fetch_assoc();

// Update status peminjaman asli
if ($ref && $ref['id_referensi']) {
    $sql2 = "UPDATE peminjaman SET status = '$status' WHERE id = '{$ref['id_referensi']}'";
    $conn->query($sql2);
}

echo json_encode(['status' => 'success']);
$conn->close();
?>