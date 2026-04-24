<?php
session_start();
header('Content-Type: application/json');
require_once 'config/db.php';

if (!isset($_SESSION['visitante_id'])) {
    $_SESSION['visitante_id'] = bin2hex(random_bytes(16));
}
$session_id = $_SESSION['visitante_id'];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'error' => 'Método no permitido.']);
    exit;
}

$nombre = trim($_POST['nombre'] ?? '');
$edad = intval($_POST['edad'] ?? 0);
$altura = floatval($_POST['altura'] ?? 0);
$peso = floatval($_POST['peso'] ?? 0);
$genero = $_POST['genero'] ?? 'prefiero_no_decir';
$generos_validos = ['chico', 'chica', 'no_binario', 'prefiero_no_decir'];
if (!in_array($genero, $generos_validos)) {
    $genero = 'prefiero_no_decir';
}

// Validaciones (nombre, edad, altura, peso)
if (!preg_match("/^[A-Za-zÁÉÍÓÚáéíóúÑñüÜ\s]+$/u", $nombre)) {
    echo json_encode(['success' => false, 'error' => '❌ El nombre solo puede contener letras, espacios y acentos.']);
    exit;
}
if ($edad < 0 || $edad > 99) {
    echo json_encode(['success' => false, 'error' => '❌ La edad debe estar entre 0 y 99 años.']);
    exit;
}
if ($altura < 0.5 || $altura > 2.5) {
    echo json_encode(['success' => false, 'error' => '❌ Altura inválida. Debe estar entre 0.50 y 2.50 metros.']);
    exit;
}
if ($peso < 10 || $peso > 300) {
    echo json_encode(['success' => false, 'error' => '❌ Peso inválido. Debe estar entre 10 y 300 kg.']);
    exit;
}

// Límite de 5 registros
$stmt = $conexion->prepare("SELECT COUNT(*) FROM usuarios WHERE session_id = ?");
$stmt->bind_param("s", $session_id);
$stmt->execute();
$stmt->bind_result($count);
$stmt->fetch();
$stmt->close();
if ($count >= 5) {
    echo json_encode(['success' => false, 'error' => 'Límite de 5 registros alcanzado.']);
    exit;
}

// Nombre duplicado
$stmt = $conexion->prepare("SELECT id FROM usuarios WHERE session_id = ? AND nombre = ?");
$stmt->bind_param("ss", $session_id, $nombre);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows > 0) {
    echo json_encode(['success' => false, 'error' => 'Ya tienes un registro con ese nombre. Usa otro.']);
    $stmt->close();
    exit;
}
$stmt->close();

// Procesar imagen
if (!isset($_FILES['imagen']) || $_FILES['imagen']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(['success' => false, 'error' => 'Debes seleccionar una imagen válida.']);
    exit;
}

$carpetaDestino = 'uploads/';
if (!file_exists($carpetaDestino)) mkdir($carpetaDestino, 0777, true);

$extension = strtolower(pathinfo($_FILES['imagen']['name'], PATHINFO_EXTENSION));
if (!in_array($extension, ['jpg', 'jpeg', 'png'])) {
    echo json_encode(['success' => false, 'error' => 'Solo JPG, JPEG o PNG.']);
    exit;
}

$nombreUnico = uniqid() . '.' . $extension;
$rutaCompleta = $carpetaDestino . $nombreUnico;

if (!move_uploaded_file($_FILES['imagen']['tmp_name'], $rutaCompleta)) {
    echo json_encode(['success' => false, 'error' => 'Error al guardar la imagen.']);
    exit;
}

$fecha = date('Y-m-d H:i:s');

// INSERT con género
$sql = "INSERT INTO usuarios (nombre, edad, altura, peso, imagen, fecha_registro, session_id, genero) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
$stmt = $conexion->prepare($sql);
if (!$stmt) {
    unlink($rutaCompleta);
    echo json_encode(['success' => false, 'error' => 'Error preparando consulta: ' . $conexion->error]);
    exit;
}

$stmt->bind_param("siddssss", $nombre, $edad, $altura, $peso, $nombreUnico, $fecha, $session_id, $genero);

if ($stmt->execute()) {
    echo json_encode([
        'success' => true,
        'usuario' => [
            'id' => $conexion->insert_id,
            'nombre' => $nombre,
            'imagen' => $rutaCompleta
        ]
    ]);
} else {
    unlink($rutaCompleta);
    echo json_encode(['success' => false, 'error' => 'Error en BD: ' . $stmt->error]);
}
?>