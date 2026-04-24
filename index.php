<?php
session_start();
require_once 'config/db.php';

if (!isset($_SESSION['visitante_id'])) {
    $_SESSION['visitante_id'] = bin2hex(random_bytes(16));
}
$session_id = $_SESSION['visitante_id'];

// Obtener todos los usuarios (incluyendo peso)
$sql = "SELECT id, nombre, imagen, peso FROM usuarios WHERE session_id = ? ORDER BY id DESC";
$stmt = $conexion->prepare($sql);
$stmt->bind_param("s", $session_id);
$stmt->execute();
$resultado = $stmt->get_result();
$usuarios = $resultado->fetch_all(MYSQLI_ASSOC);
$totalUsuarios = count($usuarios);
$puedeRegistrar = $totalUsuarios < 5;

$mostrarBienvenida = ($totalUsuarios == 0);
$mostrarLista = ($totalUsuarios > 0);
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MLML - My Life My Love</title>
    <link rel="stylesheet" href="assets/css/styles.css">
</head>
<body>

<!-- PANTALLA 0: BIENVENIDA -->
<div id="pantallaBienvenida" class="pantalla <?= $mostrarBienvenida ? 'visible' : 'oculto' ?>">
    <button class="logo-btn" id="logoBienvenidaBtn">
        <img src="assets/img/ban.png" alt="Logo MLML">
    </button>
    <div class="info-box">
        <p>Bienvenido a My Life My Love 💖</p>
        <p>Esta pagina web fue hecha para mejorar los buenos hábitos de las personas...</p>
        <p>UwU</p>
    </div>
</div>

<!-- PANTALLA 1: LISTA DE USUARIOS -->
<div id="pantallaLista" class="pantalla <?= $mostrarLista ? 'visible' : 'oculto' ?>">
    <div class="lista-container">
	
	<!-- Botón para abrir el tutorial -->
	<button id="btnTutorial" class="btn-tutorial">📖 Tutorial</button>
	
        <img src="assets/img/ban.png" alt="Logo MLML" class="logo-lista">
        <h2>Tus registros</h2>
        <?php if ($totalUsuarios == 0): ?>
            <p>Aún no tienes registros. Crea uno nuevo.</p>
        <?php else: ?>
            <div class="tabla-usuarios">
                <?php foreach ($usuarios as $usuario): ?>
                    <div class="usuario-item" data-id="<?= $usuario['id'] ?>" data-peso="<?= $usuario['peso'] ?>">
                        <div class="avatar-circle">
                            <img src="uploads/<?= htmlspecialchars($usuario['imagen']) ?>" 
                                 onerror="this.src='assets/img/default.png'">
                        </div>
                        <div class="usuario-nombre"><?= htmlspecialchars($usuario['nombre']) ?></div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
        <?php if ($puedeRegistrar): ?>
            <button id="nuevoRegistroBtn" class="btn-rosado">+ Nuevo registro</button>
        <?php else: ?>
            <p class="limite">✅ Has alcanzado el límite de 5 registros.</p>
        <?php endif; ?>
    </div>
</div>

<!-- PANTALLA 2: FORMULARIO DE REGISTRO -->
<div id="pantallaRegistro" class="pantalla oculto">
    <div class="form-container">
        <h2>Registro de usuario</h2>
        <form id="formRegistro" enctype="multipart/form-data">
            <div class="form-layout">
                <div class="left-box">
                    <input type="text" name="nombre" id="nombre" placeholder="Nombre" required
                           pattern="[A-Za-zÁÉÍÓÚáéíóúÑñüÜ\s]+"
                           title="Solo letras, espacios y acentos"
                           oninput="validarNombre(this)">
                    <input type="text" name="edad" id="edad" placeholder="Edad (ej: 25)" required
                           inputmode="numeric" pattern="\d{1,2}" maxlength="2"
                           oninput="validarEdad(this)">
                    <input type="text" name="altura" id="altura" placeholder="Altura (ej: 1.70)" required
                           inputmode="decimal" pattern="\d+\.\d{2}"
                           oninput="validarAltura(this)">
                    <input type="text" name="peso" id="peso" placeholder="Peso (ej: 70.50)" required
                           inputmode="decimal" pattern="\d+\.\d{2}"
                           oninput="validarPeso(this)">
                    <!-- Género -->
                    <div class="genero-container">
                        <button type="button" id="btnGenero" class="btn-genero">⚧ ¿Cómo te identificas? *</button>
                        <div id="opcionesGenero" class="opciones-genero oculto">
                            <label><input type="radio" name="genero" value="chico"> Chico</label>
                            <label><input type="radio" name="genero" value="chica"> Chica</label>
                            <label><input type="radio" name="genero" value="no_binario"> No binario</label>
                            <label><input type="radio" name="genero" value="prefiero_no_decir"> Prefiero no decirlo</label>
                        </div>
                    </div>
                </div>
                <div class="right-box">
                    <img id="preview" src="assets/img/default.png" alt="Preview">
                    <input type="file" name="imagen" id="imagen" accept="image/png, image/jpeg" required>
                    <button type="submit">Registrarse</button>
                    <button type="button" id="cancelarRegistro" style="background:#aaa;">Cancelar</button>
                </div>
            </div>
        </form>
        <div id="mensajeError" style="color:red; margin-top:10px;"></div>
    </div>
</div>

<!-- PANTALLA 3: PERFIL -->
<div id="pantallaPerfil" class="pantalla oculto">
    <div class="container">
        <div class="left">
            <div class="img-container">
                <img id="perfilImg" class="profile-img" src="assets/img/default.png">
            </div>
            <div class="name-box">
                <span id="perfilNombre">---</span>
            </div>
        </div>
        <div class="right">
            <img src="assets/img/ban.png" alt="Logo MLML" class="logo">
            <br><br>
            <button id="playBtn" class="play-btn">▶ PLAY</button>
            <br><br>
            <button id="volverListaBtn" class="back-btn">← Volver a mis registros</button>
        </div>
    </div>
</div>

<!-- PANTALLA 4: PLAY (carrusel) -->
<div id="pantallaPlay" class="pantalla oculto">
    <h1>Seleccione un apartado:</h1>
    <div class="play-container">
        <div class="play-columns">
            <div class="play-col-left">
                <div class="carrusel-wrapper">
                    <button class="carrusel-flecha izquierda" id="flechaIzq">&#10094;</button>
                    <div class="carrusel-contenedor">
                        <div class="carrusel-slides" id="carruselSlides">
                            <div class="opcion-card" data-opcion="salud">
                                <img src="assets/img/plato_del_buen_comer.png" alt="Salud" class="opcion-img">
                            </div>
                            <div class="opcion-card" data-opcion="ejercicio">
                                <img src="assets/img/opcion2.png" alt="Ejercicio" class="opcion-img">
                            </div>
                            <div class="opcion-card" data-opcion="nutricion">
                                <img src="assets/img/opcion3.png" alt="Nutrición" class="opcion-img">
                            </div>
                        </div>
                    </div>
                    <button class="carrusel-flecha derecha" id="flechaDer">&#10095;</button>
                </div>
            </div>
            <div class="play-col-right">
                <div class="descripcion-box">
                    <p id="descripcionTexto">Selecciona una opción para mejorar tus hábitos.</p>
                </div>
            </div>
        </div>
        <div class="play-footer">
            <button id="volverPerfilBtn" class="back-btn">← Volver al perfil</button>
        </div>
    </div>
</div>

<!-- ======================= PANTALLA 5: SALUD (corregida) ======================= -->
<div id="pantallaSalud" class="pantalla oculto">
    <div class="salud-wrapper">
        <div class="modal-salud-content">
            <div class="modal-header">
                <h2>💚 Salud - Mi consumo diario</h2>
                <button id="volverPlayBtn" class="close-modal-btn" style="background:transparent; border:none; font-size:1.5rem; cursor:pointer;">✖</button>
            </div>
            <div class="modal-body">
                <!-- SECCIÓN 1: FORMULARIO DE REGISTRO -->
                <div id="seccionRegistro" class="seccion-registro">
                    <!-- Comidas -->
                    <div class="seccion-comidas">
                        <h3>🍽️ Comidas</h3>
                        <div class="lista-items" id="listaComidas">
                            <p class="mensaje-vacio">No has registrado comidas aún.</p>
                        </div>
                        <div class="form-agregar">
                            <input type="text" id="nombreComida" placeholder="Ej: Pizza" maxlength="30">
                            <input type="number" id="kcalComida" placeholder="Calorías" step="1" min="0">
                            <select id="categoriaComida">
                                <option value="desayuno">Desayuno</option>
                                <option value="comida">Comida</option>
                                <option value="cena">Cena</option>
                            </select>
                            <button id="agregarComidaBtn">➕</button>
                        </div>
                    </div>

                    <!-- Bebidas -->
                    <div class="seccion-bebidas">
                        <h3>🥤 Bebidas</h3>
                        <div class="lista-items" id="listaBebidas">
                            <p class="mensaje-vacio">No has registrado bebidas aún.</p>
                        </div>
                        <div class="form-agregar">
                            <input type="text" id="nombreBebida" placeholder="Ej: Agua" maxlength="30">
                            <input type="number" id="mlBebida" placeholder="Mililitros" step="50" min="0">
                            <button id="agregarBebidaBtn">➕</button>
                        </div>
                    </div>

                    <!-- Botones de acción (unificados) -->
                    <div class="acciones-salud">
                        <button id="reiniciarDiaBtn" class="btn-secundario">🔄 Reiniciar día</button>
                        <button id="guardarDiaBtn" class="btn-guardar">💾 Guardar día</button>
                        <button id="verRecomendacionesBtn" class="btn-recomendacion">📈 Ver recomendaciones</button>
                    </div>
                </div>

                <!-- SECCIÓN 2: PANEL DE RECOMENDACIONES (carrusel con gráficas) -->
                <div id="seccionRecomendaciones" class="seccion-recomendaciones oculto">
                    <div class="carrusel-recomendaciones">
                        <!-- Slide 1: Resumen del día (metas, totales, consejo) -->
                        <div class="slide active" id="slideResumen">
                            <div class="metas-dia">
                                <h3>🎯 Tus metas de hoy</h3>
                                <p>🔥 Calorías recomendadas: <span id="metaCalorias">0</span> kcal</p>
                                <p>💧 Agua recomendada: <span id="metaAgua">0</span> ml (<span id="metaAguaLitros">0</span> L)</p>
                            </div>
                            <div class="totales-consumidos">
                                <h3>✅ Totales hasta ahora</h3>
                                <p>🍽️ Consumidas: <span id="totalCalorias">0</span> kcal</p>
                                <div class="barra-progreso">
                                    <div id="barraCalorias" class="barra-llenado" style="width:0%"></div>
                                </div>
                                <p>🥤 Bebidas: <span id="totalAgua">0</span> ml (<span id="totalAguaLitros">0.00</span> L)</p>
                                <div class="barra-progreso">
                                    <div id="barraAgua" class="barra-llenado" style="width:0%"></div>
                                </div>
                            </div>
                            <div class="consejo-dia" id="consejoDia">
                                💡 ¡Empieza a registrar tus comidas y bebidas para ver tu progreso!
                            </div>
                        </div>

                        <!-- Slide 2: Gráfica de barras comparativa -->
                        <div class="slide" id="slideComparativa">
                            <h3>📊 Comparativa del día</h3>
                            <canvas id="graficaComparativa" width="400" height="250"></canvas>
                        </div>

                        <!-- Slide 3: Gráfica de líneas (historial 7 días) + mensaje motivador -->
						<div class="slide" id="slideHistorico">
							<h3>📈 Evolución últimos 7 días</h3>
							<canvas id="graficaHistorica" width="400" height="250"></canvas>
							<div id="mensajeMotivador" class="mensaje-motivador"></div>
						<!-- 👇 Botón para eliminar historial (se muestra solo si hay 7+ registros) -->
							<button id="btnEliminarHistorial" class="btn-eliminar-historial" style="display: none;">🗑️ Eliminar todo el historial</button>
						</div>

                        <!-- Botones del carrusel -->
                        <button class="prev-slide" id="prevSlide">◀</button>
                        <button class="next-slide" id="nextSlide">▶</button>
                    </div>
                    <div class="acciones-recomendacion">
                        <button id="volverRegistroBtn" class="back-btn">← Volver al registro</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<script src="assets/js/script.js"></script>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>

<!-- MODAL DE TUTORIAL (con audio y carrusel) -->
<div id="modalTutorial" class="modal-tutorial">
    <div class="modal-tutorial-content">
        <div class="modal-tutorial-header">
            <h2>📖 Tutorial de uso</h2>
            <button id="cerrarTutorialBtn" class="close-tutorial-btn">✖</button>
        </div>
        <div class="modal-tutorial-body">
            <!-- Reproductor de audio -->
            <div class="audio-player">
                <audio id="audioTutorial" controls>
                    <source src="assets/audio/tutorial.mp3" type="audio/mpeg">
                    Tu navegador no soporta audio.
                </audio>
            </div>
            <!-- Carrusel de imágenes -->
            <div class="carrusel-tutorial">
                <button class="carrusel-tutorial-flecha izquierda" id="tutorialPrev">◀</button>
                <div class="carrusel-tutorial-contenedor">
                    <div class="carrusel-tutorial-slides" id="tutorialSlides">
                        <img src="assets/img/tutorial/paso1.png" alt="Paso 1">
                        <img src="assets/img/tutorial/paso2.png" alt="Paso 2">
                        <img src="assets/img/tutorial/paso3.png" alt="Paso 3">
                        <img src="assets/img/tutorial/paso4.png" alt="Paso 4">
                        <img src="assets/img/tutorial/paso5.png" alt="Paso 5">
                        <img src="assets/img/tutorial/paso6.png" alt="Paso 6">
                        <img src="assets/img/tutorial/paso7.png" alt="Paso 7">
                        <img src="assets/img/tutorial/paso8.png" alt="Paso 8">
                        <img src="assets/img/tutorial/paso9.png" alt="Paso 9">
                        <img src="assets/img/tutorial/paso10.png" alt="Paso 10">
                        <img src="assets/img/tutorial/paso11.png" alt="Paso 11">
                        <!-- Agrega más imágenes según necesites -->
                    </div>
                </div>
                <button class="carrusel-tutorial-flecha derecha" id="tutorialNext">▶</button>
            </div>
            <p class="tutorial-indicador">Desliza las imágenes para seguir el tutorial. El audio se puede pausar cuando quieras.</p>
        </div>
    </div>
</div>

</body>
</html>