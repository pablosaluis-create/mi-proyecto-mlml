<?php
$conexion = new mysqli("localhost", "root", "", "mlml");

if ($conexion->connect_error) {
    die("Error de conexión: " . $conexion->connect_error);
}

// Para que los caracteres especiales se guarden bien
$conexion->set_charset("utf8");
?>