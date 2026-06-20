<?php
session_start();
header('Content-Type: application/json');
include 'koneksi.php';

$username = $_POST['username'] ?? '';
$password = md5($_POST['password'] ?? '');
$role = $_POST['role'] ?? '';

// Cek di database
$sql = "SELECT * FROM users WHERE username = '$username' AND password = '$password' AND role = '$role'";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['role'] = $user['role'];
    $_SESSION['username'] = $user['username'];
    $_SESSION['nama_lengkap'] = $user['nama_lengkap'];
    
    echo json_encode(['status' => 'success', 'role' => $user['role']]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Username/password/role salah']);
}

$conn->close();
?>