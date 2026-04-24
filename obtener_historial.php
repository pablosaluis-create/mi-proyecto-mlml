<?php
session_start();
require_once 'config/db.php';

$usuario_id = $_GET['usuario_id'] ?? 0;
if (!$usuario_id) {
    echo json_encode([]);
    exit;
}

// Validar sesión (opcional pero recomendado)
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

// Obtener últimos 7 días (ordenados ascendente para la gráfica)
$stmt = $conexion->prepare("
    SELECT fecha, calorias_totales, agua_total_ml 
    FROM historial_diario 
    WHERE usuario_id = ? 
    ORDER BY fecha ASC 
    LIMIT 45
");
$stmt->bind_param("i", $usuario_id);
$stmt->execute();
$result = $stmt->get_result();
$historial = [];
while ($row = $result->fetch_assoc()) {
    $historial[] = $row;
}
echo json_encode($historial);
?>