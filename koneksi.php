<?php
$host = 'localhost';
$user = 'root';
$pass = '';
$db = 'lab_peminjaman';

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die(json_encode(['error' => 'Koneksi gagal: ' . $conn->connect_error]));
}

// Set timezone
date_default_timezone_set('Asia/Jakarta');
?>