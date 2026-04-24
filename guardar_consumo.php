<?php
session_start();
header('Content-Type: application/json');
require_once 'config/db.php';

if (!isset($_SESSION['visitante_id'])) {
    echo json_encode(['success' => false, 'error' => 'No session']);
    exit;
}
$session_id = $_SESSION['visitante_id'];

$usuario_id = $_POST['usuario_id'] ?? 0;
if (!$usuario_id) {
    echo json_encode(['success' => false, 'error' => 'Usuario no identificado']);
    exit;
}

// Verificar que el usuario pertenezca a la sesión
$stmt = $conexion->prepare("SELECT id FROM usuarios WHERE id = ? AND session_id = ?");
$stmt->bind_param("is", $usuario_id, $session_id);
$stmt->execute();
$stmt->store_result();
if ($stmt->num_rows == 0) {
    echo json_encode(['success' => false, 'error' => 'Usuario no válido']);
    exit;
}
$stmt->close();

$accion = $_POST['accion'] ?? 'agregar';
$fecha = date('Y-m-d');

if ($accion === 'agregar') {
    $tipo = $_POST['tipo']; // 'comida' o 'bebida'
    $nombre = trim($_POST['nombre']);
    $cantidad = floatval($_POST['cantidad']);
    
    if ($tipo === 'comida') {
        $categoria = $_POST['categoria'] ?? 'comida';
        $unidad = 'kcal';
        if (!in_array($categoria, ['desayuno', 'comida', 'cena'])) {
            $categoria = 'comida';
        }
    } else {
        $categoria = null;
        $unidad = 'ml';
    }
    
    // Verificar límite diario por tipo (máximo 5)
    $stmt = $conexion->prepare("SELECT COUNT(*) FROM consumos WHERE usuario_id = ? AND fecha = ? AND tipo = ?");
    $stmt->bind_param("iss", $usuario_id, $fecha, $tipo);
    $stmt->execute();
    $stmt->bind_result($count);
    $stmt->fetch();
    $stmt->close();
    
    if ($count >= 5) {
        echo json_encode(['success' => false, 'error' => "Máximo 5 $tipo por día"]);
        exit;
    }
    
    $stmt = $conexion->prepare("INSERT INTO consumos (usuario_id, fecha, tipo, categoria, nombre, cantidad, unidad) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("issssds", $usuario_id, $fecha, $tipo, $categoria, $nombre, $cantidad, $unidad);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'id' => $conexion->insert_id]);
    } else {
        echo json_encode(['success' => false, 'error' => $stmt->error]);
    }
    $stmt->close();
} 
elseif ($accion === 'eliminar') {
    $id_consumo = intval($_POST['id']);
    $stmt = $conexion->prepare("DELETE FROM consumos WHERE id = ? AND usuario_id = ?");
    $stmt->bind_param("ii", $id_consumo, $usuario_id);
    if ($stmt->execute()) {
        echo json_encode(['success' => true]);
    } else {
        echo json_encode(['success' => false, 'error' => $stmt->error]);
    }
    $stmt->close();
}
elseif ($accion === 'reiniciar') {
    $stmt = $conexion->prepare("DELETE FROM consumos WHERE usuario_id = ? AND fecha = ?");
    $stmt->bind_param("is", $usuario_id, $fecha);
    $stmt->execute();
    echo json_encode(['success' => true]);
    $stmt->close();
}
elseif ($accion === 'guardar_dia') {
    // Obtener totales del día actual desde la tabla consumos
    $stmt = $conexion->prepare("
        SELECT 
            SUM(CASE WHEN unidad = 'kcal' THEN cantidad ELSE 0 END) as total_kcal,
            SUM(CASE WHEN unidad = 'ml' THEN cantidad ELSE 0 END) as total_ml
        FROM consumos 
        WHERE usuario_id = ? AND fecha = ?
    ");
    $stmt->bind_param("is", $usuario_id, $fecha);
    $stmt->execute();
    $result = $stmt->get_result();
    $totales = $result->fetch_assoc();
    $total_kcal = $totales['total_kcal'] ?? 0;
    $total_ml = $totales['total_ml'] ?? 0;
    $stmt->close();

    // Guardar o actualizar en historial_diario
    $stmt = $conexion->prepare("
        INSERT INTO historial_diario (usuario_id, fecha, calorias_totales, agua_total_ml) 
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            calorias_totales = VALUES(calorias_totales),
            agua_total_ml = VALUES(agua_total_ml)
    ");
    $stmt->bind_param("isii", $usuario_id, $fecha, $total_kcal, $total_ml);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Día guardado correctamente']);
    } else {
        echo json_encode(['success' => false, 'error' => $stmt->error]);
    }
    $stmt->close();
}
// ========== NUEVA ACCIÓN: ELIMINAR TODO EL HISTORIAL ==========
elseif ($accion === 'eliminar_historial') {
    $stmt = $conexion->prepare("DELETE FROM historial_diario WHERE usuario_id = ?");
    $stmt->bind_param("i", $usuario_id);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Historial eliminado correctamente']);
    } else {
        echo json_encode(['success' => false, 'error' => $stmt->error]);
    }
    $stmt->close();
}
else {
    echo json_encode(['success' => false, 'error' => 'Acción no válida']);
}
?>