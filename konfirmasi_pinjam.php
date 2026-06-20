<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

if (!isset($_SESSION['user_id']) || $_SESSION['role'] != 'ptg') {
    echo json_encode(['error' => 'Unauthorized']);
    exit;
}

$id = $_POST['id'] ?? 0;
$status = $_POST['status'] ?? '';

if (!in_array($status, ['Disetujui', 'Ditolak'])) {
    echo json_encode(['status' => 'error', 'message' => 'Status tidak valid']);
    exit;
}

$sql = "UPDATE peminjaman SET status = '$status' WHERE id = '$id' AND jenis = 'Peminjaman'";

if ($conn->query($sql)) {
    echo json_encode(['status' => 'success']);
} else {
    echo json_encode(['status' => 'error', 'message' => $conn->error]);
}

$conn->close();
?>