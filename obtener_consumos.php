<?php
session_start();
require_once 'config/db.php';

$usuario_id = $_GET['usuario_id'] ?? 0;
$fecha = $_GET['fecha'] ?? date('Y-m-d');

if (!$usuario_id) {
    echo json_encode([]);
    exit;
}

// Opcional: validar sesión
if (!isset($_SESSION['visitante_id'])) {
    echo json_encode([]);
    exit;
}
$session_id = $_SESSION['visitante_id'];
$stmt = $conexion->prepare("SELECT id FROM usuarios WHERE id = ? AND session_id = ?");
$stmt->bind_param("is", $usuario_id, $session_id);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows == 0) {
    echo json_encode([]);
    exit;
}
$stmt->close();

$stmt = $conexion->prepare("SELECT id, tipo, nombre, cantidad, unidad FROM consumos WHERE usuario_id = ? AND fecha = ? ORDER BY id");
$stmt->bind_param("is", $usuario_id, $fecha);
$stmt->execute();
$result = $stmt->get_result();
$consumos = [];
while ($row = $result->fetch_assoc()) {
    $consumos[] = $row;
}
echo json_encode($consumos);
?>