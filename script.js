document.addEventListener("DOMContentLoaded", () => {
    const bienvenida = document.getElementById("pantallaBienvenida");
    const lista = document.getElementById("pantallaLista");
    const registro = document.getElementById("pantallaRegistro");
    const perfil = document.getElementById("pantallaPerfil");
    const pantallaPlay = document.getElementById("pantallaPlay");
    const pantallaSalud = document.getElementById("pantallaSalud");

    const logoBienvenida = document.getElementById("logoBienvenidaBtn");
    const nuevoRegistroBtn = document.getElementById("nuevoRegistroBtn");
    const cancelarRegistro = document.getElementById("cancelarRegistro");
    const volverListaBtn = document.getElementById("volverListaBtn");
    const playBtn = document.getElementById("playBtn");
    const volverPerfilBtn = document.getElementById("volverPerfilBtn");
    const volverPlayBtn = document.getElementById("volverPlayBtn");

    const form = document.getElementById("formRegistro");
    const imagenInput = document.getElementById("imagen");
    const preview = document.getElementById("preview");
    const mensajeError = document.getElementById("mensajeError");

    // ========== GÉNERO ==========
    const btnGenero = document.getElementById("btnGenero");
    const opcionesGenero = document.getElementById("opcionesGenero");
    if (btnGenero) {
        btnGenero.addEventListener("click", () => {
            opcionesGenero.classList.toggle("oculto");
        });
    }

    // ========== VALIDACIONES EN TIEMPO REAL ==========
    window.validarNombre = function(input) {
        input.value = input.value.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñüÜ\s]/g, '');
        input.classList.remove('input-error');
    };
    window.validarEdad = function(input) {
        let valor = input.value.replace(/[^0-9]/g, '');
        if (valor.length > 2) valor = valor.slice(0, 2);
        input.value = valor;
        input.classList.remove('input-error');
    };
    window.validarAltura = function(input) {
        let valor = input.value.replace(/[^0-9.]/g, '');
        let partes = valor.split('.');
        if (partes.length > 2) valor = partes[0] + '.' + partes.slice(1).join('');
        input.value = valor;
        input.classList.remove('input-error');
    };
    window.validarPeso = function(input) {
        let valor = input.value.replace(/[^0-9.]/g, '');
        let partes = valor.split('.');
        if (partes.length > 2) valor = partes[0] + '.' + partes.slice(1).join('');
        if (partes[0] && partes[0].length > 3) valor = partes[0].slice(0,3) + (partes[1] ? '.' + partes[1] : '');
        input.value = valor;
        input.classList.remove('input-error');
    };

    // ========== LOGO Y LISTA ==========
    if (logoBienvenida) {
        logoBienvenida.addEventListener("click", () => {
            bienvenida.classList.add("oculto");
            bienvenida.classList.remove("visible");
            lista.classList.remove("oculto");
            lista.classList.add("visible");
        });
    }

    // Previsualización de imagen
    if (imagenInput) {
        imagenInput.addEventListener("change", (e) => {
            const file = e.target.files[0];
            if (file) preview.src = URL.createObjectURL(file);
        });
    }

    // Botón "Nuevo registro"
    if (nuevoRegistroBtn) {
        nuevoRegistroBtn.addEventListener("click", () => {
            lista.classList.add("oculto");
            lista.classList.remove("visible");
            registro.classList.remove("oculto");
            registro.classList.add("visible");
            form.reset();
            preview.src = "assets/img/default.png";
            mensajeError.innerText = "";
            document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
            
            const radiosGenero = document.querySelectorAll('input[name="genero"]');
            radiosGenero.forEach(r => r.checked = false);
            if (opcionesGenero) opcionesGenero.classList.add("oculto");
            if (btnGenero) btnGenero.style.border = "";
        });
    }

    // Cancelar registro
    if (cancelarRegistro) {
        cancelarRegistro.addEventListener("click", () => {
            registro.classList.add("oculto");
            registro.classList.remove("visible");
            lista.classList.remove("oculto");
            lista.classList.add("visible");
        });
    }

    // Envío del formulario
    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            mensajeError.innerText = "";
            
            const nombre = document.getElementById("nombre").value.trim();
            const edad = document.getElementById("edad").value.trim();
            const altura = document.getElementById("altura").value.trim();
            const peso = document.getElementById("peso").value.trim();
            const imagen = document.getElementById("imagen").files[0];

            if (!/^[A-Za-zÁÉÍÓÚáéíóúÑñüÜ\s]+$/.test(nombre)) {
                mensajeError.innerText = "❌ El nombre solo puede contener letras, espacios y acentos.";
                document.getElementById("nombre").classList.add("input-error");
                return;
            }
            if (!/^\d{1,2}$/.test(edad) || parseInt(edad) < 0 || parseInt(edad) > 99) {
                mensajeError.innerText = "❌ La edad debe ser un número de 1 o 2 dígitos (0-99).";
                document.getElementById("edad").classList.add("input-error");
                return;
            }
            if (!/^\d+(\.\d{1,2})?$/.test(altura) || parseFloat(altura) < 0.5 || parseFloat(altura) > 2.5) {
                mensajeError.innerText = "❌ Altura inválida. Usa formato como 1.70 (0.50 - 2.50).";
                document.getElementById("altura").classList.add("input-error");
                return;
            }
            if (!/^\d+(\.\d{1,2})?$/.test(peso) || parseFloat(peso) < 10 || parseFloat(peso) > 300) {
                mensajeError.innerText = "❌ Peso inválido. Usa formato como 70.50 (10 - 300 kg).";
                document.getElementById("peso").classList.add("input-error");
                return;
            }
            if (!imagen) {
                mensajeError.innerText = "❌ Debes seleccionar una imagen.";
                return;
            }

            const generoSeleccionado = document.querySelector('input[name="genero"]:checked');
            if (!generoSeleccionado) {
                mensajeError.innerText = "❌ Debes seleccionar cómo te identificas (género).";
                if (btnGenero) btnGenero.style.border = "2px solid red";
                return;
            } else {
                if (btnGenero) btnGenero.style.border = "";
            }

            const formData = new FormData(form);
            try {
                const response = await fetch("guardar.php", { method: "POST", body: formData });
                const data = await response.json();
                if (data.success) {
                    document.getElementById("perfilNombre").innerText = data.usuario.nombre;
                    document.getElementById("perfilImg").src = data.usuario.imagen + "?t=" + Date.now();
                    registro.classList.add("oculto");
                    registro.classList.remove("visible");
                    perfil.classList.remove("oculto");
                    perfil.classList.add("visible");
                } else {
                    mensajeError.innerText = data.error || "Error al registrar.";
                }
            } catch (error) {
                mensajeError.innerText = "Error de conexión: " + error.message;
            }
        });
    }

    // ========== CLIC EN USUARIOS DE LA LISTA ==========
    let usuarioActualId = null;
    let usuarioActualPeso = null;

    const tablaUsuarios = document.querySelector(".tabla-usuarios");
    if (tablaUsuarios) {
        tablaUsuarios.addEventListener("click", (e) => {
            const item = e.target.closest(".usuario-item");
            if (!item) return;
            const nombre = item.querySelector(".usuario-nombre").innerText;
            const imgSrc = item.querySelector(".avatar-circle img").src;
            document.getElementById("perfilNombre").innerText = nombre;
            document.getElementById("perfilImg").src = imgSrc;
            
            const idAttr = item.getAttribute("data-id");
            if (idAttr) usuarioActualId = parseInt(idAttr);
            const pesoAttr = item.getAttribute("data-peso");
            if (pesoAttr && !isNaN(pesoAttr)) {
                usuarioActualPeso = parseFloat(pesoAttr);
                console.log("Peso cargado:", usuarioActualPeso);
            } else {
                usuarioActualPeso = null;
                console.warn("No se encontró data-peso, se usará AJAX");
            }
            
            if (typeof reiniciarCalculadoraSalud === "function") {
                reiniciarCalculadoraSalud();
            }
            
            lista.classList.add("oculto");
            lista.classList.remove("visible");
            perfil.classList.remove("oculto");
            perfil.classList.add("visible");
        });
    }

    // Volver a la lista desde perfil
    if (volverListaBtn) {
        volverListaBtn.addEventListener("click", () => {
            perfil.classList.add("oculto");
            perfil.classList.remove("visible");
            lista.classList.remove("oculto");
            lista.classList.add("visible");
        });
    }

    // Botón PLAY
    if (playBtn) {
        playBtn.addEventListener("click", () => {
            perfil.classList.add("oculto");
            perfil.classList.remove("visible");
            pantallaPlay.classList.remove("oculto");
            pantallaPlay.classList.add("visible");
            if (typeof reiniciarCarrusel === "function") reiniciarCarrusel();
        });
    }

    // Volver al perfil desde pantalla Play
    if (volverPerfilBtn) {
        volverPerfilBtn.addEventListener("click", () => {
            pantallaPlay.classList.add("oculto");
            pantallaPlay.classList.remove("visible");
            perfil.classList.remove("oculto");
            perfil.classList.add("visible");
        });
    }

    // Volver al carrusel desde pantalla Salud
    if (volverPlayBtn) {
        volverPlayBtn.addEventListener("click", () => {
            pantallaSalud.classList.add("oculto");
            pantallaSalud.classList.remove("visible");
            pantallaPlay.classList.remove("oculto");
            pantallaPlay.classList.add("visible");
            if (typeof reiniciarCarrusel === "function") reiniciarCarrusel();
        });
    }

    // ========== CARRUSEL PRINCIPAL (OPCIONES) ==========
    const slidesContainer = document.getElementById("carruselSlides");
    const flechaIzq = document.getElementById("flechaIzq");
    const flechaDer = document.getElementById("flechaDer");
    const descripcionTexto = document.getElementById("descripcionTexto");

    if (slidesContainer && flechaIzq && flechaDer) {
        let indiceActual = 0;
        const totalOpciones = document.querySelectorAll(".opcion-card").length;
        const anchoTarjeta = 200;
        const desplazamiento = anchoTarjeta + 6;

        const textos = [
            "🌟 SALUD: Monitorea tus signos vitales, recibe recordatorios para chequeos médicos y lleva un registro de tu bienestar general.",
            "💪 EJERCICIO: Accede a rutinas personalizadas, sigue tus pasos diarios y alcanza tus metas de actividad física.",
            "🥗 NUTRICIÓN: Planifica comidas balanceadas, recibe recomendaciones según tus objetivos y controla tu ingesta calórica."
        ];

        function actualizarCarrusel() {
            const desplazamientoTotal = -(indiceActual * desplazamiento);
            slidesContainer.style.transform = `translateX(${desplazamientoTotal}px)`;
            if (descripcionTexto) descripcionTexto.innerText = textos[indiceActual];
        }

        window.reiniciarCarrusel = function() {
            indiceActual = 0;
            actualizarCarrusel();
        };

        flechaDer.addEventListener("click", () => {
            if (indiceActual < totalOpciones - 1) {
                indiceActual++;
                actualizarCarrusel();
            }
        });
        flechaIzq.addEventListener("click", () => {
            if (indiceActual > 0) {
                indiceActual--;
                actualizarCarrusel();
            }
        });
        actualizarCarrusel();
    }

    // ========== BOTONES DEL CARRUSEL PRINCIPAL ==========
    const opciones = document.querySelectorAll(".opcion-card");
    if (opciones.length) {
        opciones.forEach(card => {
            card.addEventListener("click", (e) => {
                e.stopPropagation();
                const opcion = card.getAttribute("data-opcion");
                if (opcion === "salud") {
                    pantallaPlay.classList.add("oculto");
                    pantallaPlay.classList.remove("visible");
                    pantallaSalud.classList.remove("oculto");
                    pantallaSalud.classList.add("visible");
                    cargarConsumosDelDia();
                } else if (opcion === "ejercicio" || opcion === "nutricion") {
                    mostrarModalDesarrollo(opcion);
                }
            });
        });
    }

    function mostrarModalDesarrollo(opcion) {
        const modal = document.createElement("div");
        modal.className = "modal-dev";
        let titulo = opcion === "ejercicio" ? "Ejercicio" : "Nutrición";
        modal.innerHTML = `
            <p>🚧 <strong>${titulo}</strong> está en desarrollo.</p>
            <p>Próximamente tendremos contenido para ti. ¡Vuelve pronto!</p>
            <button id="cerrarModalBtn">Regresar</button>
        `;
        document.body.appendChild(modal);
        const cerrarBtn = document.getElementById("cerrarModalBtn");
        cerrarBtn.addEventListener("click", () => modal.remove());
        modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
    }

    // ========== CALCULADORA DE SALUD CON AJAX Y PERSISTENCIA ==========
    let pesoUsuarioSalud = null;

    function calcularMetas(peso) {
        const kcalRec = Math.round(peso * 30);
        const aguaRecMl = Math.round(peso * 35);
        const metaCaloriasSpan = document.getElementById("metaCalorias");
        const metaAguaSpan = document.getElementById("metaAgua");
        const metaAguaLitrosSpan = document.getElementById("metaAguaLitros");
        if (metaCaloriasSpan) metaCaloriasSpan.innerText = kcalRec;
        if (metaAguaSpan) metaAguaSpan.innerText = aguaRecMl;
        if (metaAguaLitrosSpan) metaAguaLitrosSpan.innerText = (aguaRecMl / 1000).toFixed(1);
        return { kcalRec, aguaRecMl };
    }

    function actualizarTotales() {
        let totalKcal = 0;
        let totalMl = 0;
        document.querySelectorAll("#listaComidas .item-consumo .cantidad").forEach(el => {
            totalKcal += parseInt(el.innerText.split(" ")[0]) || 0;
        });
        document.querySelectorAll("#listaBebidas .item-consumo .cantidad").forEach(el => {
            totalMl += parseInt(el.innerText.split(" ")[0]) || 0;
        });

        const totalCaloriasSpan = document.getElementById("totalCalorias");
        const totalAguaSpan = document.getElementById("totalAgua");
        const totalAguaLitrosSpan = document.getElementById("totalAguaLitros");
        if (totalCaloriasSpan) totalCaloriasSpan.innerText = totalKcal;
        if (totalAguaSpan) totalAguaSpan.innerText = totalMl;
        if (totalAguaLitrosSpan) totalAguaLitrosSpan.innerText = (totalMl / 1000).toFixed(2);
        
        const metaKcal = parseInt(document.getElementById("metaCalorias")?.innerText || "0");
        const metaMl = parseInt(document.getElementById("metaAgua")?.innerText || "0");
        
        let porcentajeKcal = metaKcal ? (totalKcal / metaKcal) * 100 : 0;
        let porcentajeMl = metaMl ? (totalMl / metaMl) * 100 : 0;
        if (porcentajeKcal > 100) porcentajeKcal = 100;
        if (porcentajeMl > 100) porcentajeMl = 100;
        const barraCalorias = document.getElementById("barraCalorias");
        const barraAgua = document.getElementById("barraAgua");
        if (barraCalorias) barraCalorias.style.width = porcentajeKcal + "%";
        if (barraAgua) barraAgua.style.width = porcentajeMl + "%";
        
        const consejoDiv = document.getElementById("consejoDia");
        if (consejoDiv) {
            let consejo = "";
            if (totalKcal > metaKcal) {
                consejo = "⚠️ ¡Cuidado! Has superado tus calorías diarias. Intenta comer más ligero el resto del día.";
            } else if (totalKcal > metaKcal * 0.9) {
                consejo = "🔔 Estás cerca del límite de calorías. Elige porciones pequeñas.";
            } else if (totalMl < metaMl) {
                consejo = "💧 Te falta agua. ¡Bebe al menos " + (metaMl - totalMl) + " ml más hoy!";
            } else if (totalKcal === 0 && totalMl === 0) {
                consejo = "💡 ¡Empieza a registrar tus comidas y bebidas para ver tu progreso!";
            } else {
                consejo = "🌟 ¡Vas muy bien! Sigue así, mantén el equilibrio.";
            }
            consejoDiv.innerHTML = consejo;
        }
        
        // Si la gráfica comparativa está visible, actualízala
        if (document.getElementById("slideComparativa")?.classList.contains("active")) {
            actualizarGraficaComparativa();
        }
    }

    // ---------- Funciones para la BD de consumos ----------
    function agregarItemDesdeBD(tipo, nombre, cantidad, idBD) {
        const listaId = tipo === "comida" ? "listaComidas" : "listaBebidas";
        const contenedor = document.getElementById(listaId);
        if (contenedor.querySelector(".mensaje-vacio")) contenedor.innerHTML = "";
        const itemDiv = document.createElement("div");
        itemDiv.className = "item-consumo";
        itemDiv.setAttribute("data-id", idBD);
        itemDiv.innerHTML = `
            <span class="nombre">${escapeHtml(nombre)}</span>
            <span class="cantidad">${cantidad} ${tipo === "comida" ? "kcal" : "ml"}</span>
            <button class="btn-eliminar" data-id="${idBD}">🗑️</button>
        `;
        contenedor.appendChild(itemDiv);
        const btnEliminar = itemDiv.querySelector(".btn-eliminar");
        btnEliminar.addEventListener("click", () => {
            eliminarConsumoBD(idBD, itemDiv);
        });
    }

    function cargarConsumosDelDia() {
        if (!usuarioActualId) return;
        const hoy = new Date().toISOString().slice(0,10);
        fetch(`obtener_consumos.php?usuario_id=${usuarioActualId}&fecha=${hoy}`)
            .then(response => response.json())
            .then(data => {
                document.getElementById("listaComidas").innerHTML = '<p class="mensaje-vacio">No has registrado comidas aún.</p>';
                document.getElementById("listaBebidas").innerHTML = '<p class="mensaje-vacio">No has registrado bebidas aún.</p>';
                data.forEach(consumo => {
                    const tipo = (consumo.unidad === 'kcal') ? 'comida' : 'bebida';
                    agregarItemDesdeBD(tipo, consumo.nombre, consumo.cantidad, consumo.id);
                });
                actualizarTotales();
            })
            .catch(error => console.error("Error al cargar consumos:", error));
    }

    function eliminarConsumoBD(id, itemElement) {
        fetch("guardar_consumo.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `accion=eliminar&usuario_id=${usuarioActualId}&id=${id}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                itemElement.remove();
                const contenedorComidas = document.getElementById("listaComidas");
                const contenedorBebidas = document.getElementById("listaBebidas");
                if (contenedorComidas.children.length === 0 && !contenedorComidas.querySelector(".mensaje-vacio")) {
                    contenedorComidas.innerHTML = '<p class="mensaje-vacio">No has registrado comidas aún.</p>';
                }
                if (contenedorBebidas.children.length === 0 && !contenedorBebidas.querySelector(".mensaje-vacio")) {
                    contenedorBebidas.innerHTML = '<p class="mensaje-vacio">No has registrado bebidas aún.</p>';
                }
                actualizarTotales();
            } else {
                alert("Error al eliminar: " + data.error);
            }
        })
        .catch(error => console.error("Error:", error));
    }

    function agregarItem(tipo, nombre, cantidad, categoria = null) {
        let body = `accion=agregar&usuario_id=${usuarioActualId}&tipo=${tipo}&nombre=${encodeURIComponent(nombre)}&cantidad=${cantidad}`;
        if (tipo === 'comida' && categoria) {
            body += `&categoria=${categoria}`;
        }
        fetch("guardar_consumo.php", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: body
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                agregarItemDesdeBD(tipo, nombre, cantidad, data.id);
                actualizarTotales();
            } else {
                alert("Error al guardar: " + data.error);
            }
        })
        .catch(error => console.error("Error:", error));
    }

    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    window.reiniciarCalculadoraSalud = function() {
        pesoUsuarioSalud = null;
        const metaCaloriasSpan = document.getElementById("metaCalorias");
        const metaAguaSpan = document.getElementById("metaAgua");
        const metaAguaLitrosSpan = document.getElementById("metaAguaLitros");
        if (metaCaloriasSpan) metaCaloriasSpan.innerText = "0";
        if (metaAguaSpan) metaAguaSpan.innerText = "0";
        if (metaAguaLitrosSpan) metaAguaLitrosSpan.innerText = "0";
        const consejoDiv = document.getElementById("consejoDia");
        if (consejoDiv) consejoDiv.innerHTML = "💡 ¡Empieza a registrar tus comidas y bebidas para ver tu progreso!";
        cargarConsumosDelDia();
    };

    // Observador para el peso
    if (pantallaSalud) {
        const observer = new MutationObserver(() => {
            if (pantallaSalud.classList.contains("visible")) {
                if (usuarioActualPeso && usuarioActualPeso > 0) {
                    pesoUsuarioSalud = usuarioActualPeso;
                    calcularMetas(pesoUsuarioSalud);
                    actualizarTotales();
                }
                else if (usuarioActualId) {
                    const metaSpan = document.getElementById("metaCalorias");
                    if (metaSpan) metaSpan.innerText = "Cargando...";
                    
                    fetch("obtener_peso.php", {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: "id_usuario=" + encodeURIComponent(usuarioActualId)
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            usuarioActualPeso = data.peso;
                            pesoUsuarioSalud = usuarioActualPeso;
                            calcularMetas(pesoUsuarioSalud);
                        } else {
                            console.error("Error en obtener_peso:", data.error);
                            let peso = prompt("No se pudo obtener tu peso automáticamente. Escríbelo manualmente (kg):", "70");
                            pesoUsuarioSalud = parseFloat(peso) || 70;
                            calcularMetas(pesoUsuarioSalud);
                        }
                        actualizarTotales();
                    })
                    .catch(error => {
                        console.error("Error de red:", error);
                        let peso = prompt("Error de conexión. Ingresa tu peso manualmente (kg):", "70");
                        pesoUsuarioSalud = parseFloat(peso) || 70;
                        calcularMetas(pesoUsuarioSalud);
                        actualizarTotales();
                    });
                }
                else {
                    let peso = prompt("No se encontró información de tu peso. Ingresa tu peso (kg):", "70");
                    pesoUsuarioSalud = parseFloat(peso) || 70;
                    calcularMetas(pesoUsuarioSalud);
                    actualizarTotales();
                }
            }
        });
        observer.observe(pantallaSalud, { attributes: true, attributeFilter: ["class"] });
    }

    // ========== BOTONES DE AGREGAR Y REINICIAR ==========
    const agregarComidaBtn = document.getElementById("agregarComidaBtn");
    const agregarBebidaBtn = document.getElementById("agregarBebidaBtn");
    const reiniciarDiaBtn = document.getElementById("reiniciarDiaBtn");
    const guardarDiaBtn = document.getElementById("guardarDiaBtn");

    if (agregarComidaBtn) {
        agregarComidaBtn.addEventListener("click", () => {
            const nombre = document.getElementById("nombreComida")?.value.trim();
            const kcal = parseInt(document.getElementById("kcalComida")?.value);
            const categoria = document.getElementById("categoriaComida")?.value;
            if (nombre && !isNaN(kcal) && kcal > 0 && categoria) {
                agregarItem("comida", nombre, kcal, categoria);
                document.getElementById("nombreComida").value = "";
                document.getElementById("kcalComida").value = "";
            } else {
                alert("Ingresa un nombre, calorías válidas y selecciona una categoría.");
            }
        });
    }
    if (agregarBebidaBtn) {
        agregarBebidaBtn.addEventListener("click", () => {
            const nombre = document.getElementById("nombreBebida")?.value.trim();
            const ml = parseInt(document.getElementById("mlBebida")?.value);
            if (nombre && !isNaN(ml) && ml > 0) {
                agregarItem("bebida", nombre, ml);
                document.getElementById("nombreBebida").value = "";
                document.getElementById("mlBebida").value = "";
            } else {
                alert("Ingresa un nombre y cantidad válida (ml).");
            }
        });
    }
    if (reiniciarDiaBtn) {
        reiniciarDiaBtn.addEventListener("click", () => {
            if (confirm("¿Reiniciar todos los registros del día?")) {
                fetch("guardar_consumo.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: `accion=reiniciar&usuario_id=${usuarioActualId}`
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        cargarConsumosDelDia();
                    } else {
                        alert("Error al reiniciar: " + data.error);
                    }
                })
                .catch(error => console.error("Error:", error));
            }
        });
    }

    // Guardar día (resumen en historial)
    if (guardarDiaBtn) {
        guardarDiaBtn.addEventListener("click", () => {
            if (!usuarioActualId) {
                alert("No hay usuario seleccionado.");
                return;
            }
            fetch("guardar_consumo.php", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: `accion=guardar_dia&usuario_id=${usuarioActualId}`
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert("✅ Día guardado correctamente. Se ha actualizado tu historial.");
                    if (document.getElementById("slideHistorico")?.classList.contains("active")) {
                        actualizarGraficaHistorica();
                    }
                } else {
                    alert("Error al guardar el día: " + data.error);
                }
            })
            .catch(error => console.error("Error:", error));
        });
    }

    // ========== NUEVO: ELIMINAR TODO EL HISTORIAL ==========
    const btnEliminarHistorial = document.getElementById("btnEliminarHistorial");
    if (btnEliminarHistorial) {
        btnEliminarHistorial.addEventListener("click", () => {
            if (!usuarioActualId) {
                alert("No hay usuario seleccionado.");
                return;
            }
            if (confirm("⚠️ ¿Estás segura de que quieres eliminar TODO tu historial de días guardados? Esta acción no se puede deshacer.")) {
                fetch("guardar_consumo.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: `accion=eliminar_historial&usuario_id=${usuarioActualId}`
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert("Historial eliminado correctamente.");
                        actualizarGraficaHistorica(); // refrescar gráfica (quedará vacía)
                    } else {
                        alert("Error al eliminar historial: " + data.error);
                    }
                })
                .catch(error => console.error("Error:", error));
            }
        });
    }

    // ========== ALTERNAR ENTRE REGISTRO Y RECOMENDACIONES ==========
    const verRecomendacionesBtn = document.getElementById("verRecomendacionesBtn");
    const volverRegistroBtn = document.getElementById("volverRegistroBtn");
    const seccionRegistro = document.getElementById("seccionRegistro");
    const seccionRecomendaciones = document.getElementById("seccionRecomendaciones");

    if (verRecomendacionesBtn && seccionRegistro && seccionRecomendaciones) {
        verRecomendacionesBtn.addEventListener("click", () => {
            seccionRegistro.style.display = "none";
            seccionRecomendaciones.classList.remove("oculto");
            actualizarTotales();
            actualizarGraficaComparativa();
            actualizarGraficaHistorica();
            showSlide(0);
        });
    }
    if (volverRegistroBtn && seccionRegistro && seccionRecomendaciones) {
        volverRegistroBtn.addEventListener("click", () => {
            seccionRegistro.style.display = "block";
            seccionRecomendaciones.classList.add("oculto");
        });
    }

    // ========== CARRUSEL DE RECOMENDACIONES (GRÁFICAS) ==========
    let slideIndex = 0;
    const slides = document.querySelectorAll("#seccionRecomendaciones .slide");
    const prevSlideBtn = document.getElementById("prevSlide");
    const nextSlideBtn = document.getElementById("nextSlide");

    function showSlide(index) {
        if (!slides.length) return;
        slides.forEach((slide, i) => {
            slide.classList.toggle("active", i === index);
        });
        slideIndex = index;
        if (index === 1) actualizarGraficaComparativa();
        if (index === 2) actualizarGraficaHistorica();
    }

    if (prevSlideBtn && nextSlideBtn && slides.length) {
        prevSlideBtn.addEventListener("click", () => {
            let newIndex = slideIndex - 1;
            if (newIndex < 0) newIndex = slides.length - 1;
            showSlide(newIndex);
        });
        nextSlideBtn.addEventListener("click", () => {
            let newIndex = slideIndex + 1;
            if (newIndex >= slides.length) newIndex = 0;
            showSlide(newIndex);
        });
        showSlide(0);
    }

    // ---------- GRÁFICAS ----------
    let graficaComparativa = null;
    let graficaHistorica = null;

    function actualizarGraficaComparativa() {
        const totalKcal = parseInt(document.getElementById("totalCalorias")?.innerText || "0");
        const metaKcal = parseInt(document.getElementById("metaCalorias")?.innerText || "0");
        const totalMl = parseInt(document.getElementById("totalAgua")?.innerText || "0");
        const metaMl = parseInt(document.getElementById("metaAgua")?.innerText || "0");

        const ctx = document.getElementById("graficaComparativa")?.getContext("2d");
        if (!ctx) return;
        if (graficaComparativa) graficaComparativa.destroy();

        graficaComparativa = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Calorías (kcal)', 'Agua (ml)'],
                datasets: [
                    { label: 'Consumido', data: [totalKcal, totalMl], backgroundColor: '#ff69b4' },
                    { label: 'Meta', data: [metaKcal, metaMl], backgroundColor: '#aaa' }
                ]
            },
            options: { responsive: true, maintainAspectRatio: true, scales: { y: { beginAtZero: true } } }
        });
    }

    function actualizarGraficaHistorica() {
        if (!usuarioActualId) return;
        fetch(`obtener_historial.php?usuario_id=${usuarioActualId}`)
            .then(response => response.json())
            .then(data => {
                const fechas = data.map(item => item.fecha);
                const kcal = data.map(item => item.calorias_totales);
                const agua = data.map(item => item.agua_total_ml);
                const metaKcal = parseInt(document.getElementById("metaCalorias")?.innerText || "0");
                const metaMl = parseInt(document.getElementById("metaAgua")?.innerText || "0");

                const ctx = document.getElementById("graficaHistorica")?.getContext("2d");
                if (!ctx) return;
                if (graficaHistorica) graficaHistorica.destroy();

                graficaHistorica = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: fechas,
                        datasets: [
                            { label: 'Calorías consumidas', data: kcal, borderColor: '#ff69b4', backgroundColor: 'rgba(255,105,180,0.1)', tension: 0.3, fill: true },
                            { label: 'Meta calorías', data: Array(fechas.length).fill(metaKcal), borderColor: '#ff9999', borderDash: [5,5], fill: false },
                            { label: 'Agua consumida (ml)', data: agua, borderColor: '#4caf50', backgroundColor: 'rgba(76,175,80,0.1)', tension: 0.3, fill: true, yAxisID: 'y1' },
                            { label: 'Meta agua (ml)', data: Array(fechas.length).fill(metaMl), borderColor: '#a5d6a7', borderDash: [5,5], fill: false, yAxisID: 'y1' }
                        ]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: true,
                        scales: { y: { title: { display: true, text: 'Calorías (kcal)' } }, y1: { position: 'right', title: { display: true, text: 'Agua (ml)' } } }
                    }
                });

                // Mostrar/ocultar botón eliminar historial según cantidad de registros (mínimo 7)
                const btnEliminar = document.getElementById("btnEliminarHistorial");
                if (btnEliminar) {
                    btnEliminar.style.display = (data.length >= 7) ? "block" : "none";
                }

                // Mensaje motivador
                let mensaje = "";
                if (kcal.length >= 2) {
                    const ultimoKcal = kcal[kcal.length - 1];
                    const penultimoKcal = kcal[kcal.length - 2];
                    if (ultimoKcal > metaKcal && ultimoKcal > penultimoKcal) mensaje = "⚠️ Has aumentado tu consumo de calorías. Intenta reducir porciones.";
                    else if (ultimoKcal < metaKcal * 0.8 && ultimoKcal < penultimoKcal) mensaje = "🍽️ Estás comiendo muy poco. Asegura una alimentación balanceada.";
                    else if (Math.abs(ultimoKcal - metaKcal) / metaKcal <= 0.1) mensaje = "🌟 ¡Excelente! Estás en el rango ideal. Sigue así.";
                    else if (ultimoKcal > metaKcal) mensaje = "📈 Has superado tu meta de calorías. Modera las porciones.";
                    else mensaje = "💪 Sigue trabajando en tus hábitos. Cada día cuenta.";
                } else {
                    mensaje = "💡 Completa al menos 2 días para ver tendencias y consejos personalizados.";
                }
                const motivadorDiv = document.getElementById("mensajeMotivador");
                if (motivadorDiv) motivadorDiv.innerText = mensaje;
            })
            .catch(error => console.error("Error cargando historial:", error));
    }

    // ========== TUTORIAL MODAL ==========
    const btnTutorial = document.getElementById("btnTutorial");
    const modalTutorial = document.getElementById("modalTutorial");
    const cerrarTutorialBtn = document.getElementById("cerrarTutorialBtn");

    if (btnTutorial && modalTutorial && cerrarTutorialBtn) {
        btnTutorial.addEventListener("click", () => {
            modalTutorial.classList.add("abierto");
        });
        cerrarTutorialBtn.addEventListener("click", () => {
            modalTutorial.classList.remove("abierto");
        });
        modalTutorial.addEventListener("click", (e) => {
            if (e.target === modalTutorial) {
                modalTutorial.classList.remove("abierto");
            }
        });
    }

    // ========== CARRUSEL DEL TUTORIAL ==========
    const tutorialSlides = document.getElementById("tutorialSlides");
    const tutorialPrev = document.getElementById("tutorialPrev");
    const tutorialNext = document.getElementById("tutorialNext");
    let tutorialIndex = 0;

    if (tutorialSlides && tutorialPrev && tutorialNext) {
        const slidesTuto = tutorialSlides.children;
        const totalSlidesTuto = slidesTuto.length;
        let slideWidth = slidesTuto[0]?.clientWidth || 300;

        function actualizarCarruselTutorial() {
            tutorialSlides.style.transform = `translateX(-${tutorialIndex * slideWidth}px)`;
        }

        tutorialPrev.addEventListener("click", () => {
            if (tutorialIndex > 0) {
                tutorialIndex--;
                actualizarCarruselTutorial();
            }
        });
        tutorialNext.addEventListener("click", () => {
            if (tutorialIndex < totalSlidesTuto - 1) {
                tutorialIndex++;
                actualizarCarruselTutorial();
            }
        });
        window.addEventListener("resize", () => {
            const newWidth = slidesTuto[0]?.clientWidth || 300;
            if (newWidth !== slideWidth) {
                slideWidth = newWidth;
                actualizarCarruselTutorial();
            }
        });
        actualizarCarruselTutorial();
    }
});