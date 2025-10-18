// Almacenamiento de métricas de rendimiento por sección
let metricasBitcoin = [];
let metricasPokemon = [];
let metricasCSV = [];
let metricasSQL = [];

// Variable global para almacenar el contenido del archivo SQL
let archivoSQLContenido = null;

/**
 * Obtiene información de memoria del navegador (si está disponible)
 * @returns {Object} Objeto con información de memoria o null
 */
function obtenerMemoria() {
    if (performance.memory) {
        return {
            usedJSHeapSize: (performance.memory.usedJSHeapSize / 1048576).toFixed(2), // MB
            totalJSHeapSize: (performance.memory.totalJSHeapSize / 1048576).toFixed(2), // MB
            jsHeapSizeLimit: (performance.memory.jsHeapSizeLimit / 1048576).toFixed(2) // MB
        };
    }
    return null;
}

/**
 * Agrega una métrica a una sección específica
 * @param {string} seccion - 'bitcoin', 'pokemon' o 'csv'
 * @param {string} operacion - Nombre de la operación
 * @param {number} tiempoMs - Tiempo de ejecución en milisegundos
 * @param {boolean} esExito - Si la operación fue exitosa
 */
function agregarMetrica(seccion, operacion, tiempoMs, esExito = true) {
    const timestamp = new Date().toLocaleTimeString();
    const memoria = obtenerMemoria();

    const metrica = {
        operacion,
        tiempo: tiempoMs.toFixed(2),
        timestamp,
        exito: esExito,
        memoria: memoria ? memoria.usedJSHeapSize : 'N/A'
    };

    // Agregar a la lista correspondiente
    if (seccion === 'bitcoin') {
        metricasBitcoin.push(metrica);
        actualizarPanelMetricas('metricas-bitcoin', metricasBitcoin);
    } else if (seccion === 'pokemon') {
        metricasPokemon.push(metrica);
        actualizarPanelMetricas('metricas-pokemon', metricasPokemon);
    } else if (seccion === 'csv') {
        metricasCSV.push(metrica);
        actualizarPanelMetricas('metricas-csv', metricasCSV);
    } else if (seccion === 'sql') {
        metricasSQL.push(metrica);
        actualizarPanelMetricas('metricas-sql', metricasSQL);
    }
}

/**
 * Actualiza el panel visual de métricas de una sección específica
 * @param {string} panelId - ID del elemento del panel
 * @param {Array} metricas - Array de métricas a mostrar
 */
function actualizarPanelMetricas(panelId, metricas) {
    const panel = document.getElementById(panelId);

    if (metricas.length === 0) {
        panel.innerHTML = '<p class="no-data">Las métricas aparecerán después de consultar</p>';
        return;
    }

    // Mostrar solo las últimas 3 métricas
    const ultimasMetricas = metricas.slice(-3);

    panel.innerHTML = ultimasMetricas.map(metrica => `
        <div class="metrica-item">
            <strong>${metrica.operacion}</strong><br>
            ⏱️ Tiempo: <strong>${metrica.tiempo} ms</strong><br>
            💾 Memoria: <strong>${metrica.memoria} MB</strong><br>
            🕒 Hora: ${metrica.timestamp}<br>
            ${metrica.exito ? '✅ Exitoso' : '❌ Error'}
        </div>
    `).join('');
}

/**
 * Muestra un resultado en el DOM
 * @param {string} elementId - ID del elemento de resultado
 * @param {string} contenido - HTML del contenido
 * @param {boolean} esExito - true para éxito, false para error
 */
function mostrarResultado(elementId, contenido, esExito = true) {
    const elemento = document.getElementById(elementId);
    elemento.innerHTML = contenido;
    elemento.className = `resultado ${esExito ? 'success' : 'error'}`;
    elemento.style.display = 'block';
}

// ============================================================================
// SECCIÓN A: Consulta de precio de Bitcoin desde CoinGecko API
// ============================================================================

/**
 * Consulta el precio actual de Bitcoin y calcula la conversión
 */
async function consultarBitcoin() {
    const inputUSD = document.getElementById('usd-amount');
    const montoUSD = parseFloat(inputUSD.value);

    // Validación de entrada
    if (!montoUSD || montoUSD <= 0) {
        mostrarResultado('resultado-bitcoin',
            '<h3>Error</h3><p>Por favor, ingresa un monto válido en USD.</p>',
            false);
        return;
    }

    // Iniciar medición de rendimiento
    const inicio = performance.now();

    try {
        // Realizar petición a CoinGecko API
        const url = 'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd';
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const data = await response.json();
        const precioBTC = data.bitcoin.usd;

        // Calcular equivalente en Bitcoin
        const btcEquivalente = montoUSD / precioBTC;

        // Finalizar medición
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        // Agregar métrica
        agregarMetrica('bitcoin', 'Consulta Bitcoin (CoinGecko)', tiempoTotal, true);

        // Mostrar resultado
        mostrarResultado('resultado-bitcoin', `
            <h3>✅ Conversión Exitosa</h3>
            <p><strong>Precio actual de Bitcoin:</strong> $${precioBTC.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} USD</p>
            <p><strong>Monto ingresado:</strong> $${montoUSD.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})} USD</p>
            <p><strong>Equivalente en Bitcoin:</strong> ${btcEquivalente.toFixed(8)} BTC</p>
            <p><small>Tiempo de ejecución: ${tiempoTotal.toFixed(2)} ms</small></p>
        `);

    } catch (error) {
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('bitcoin', 'Consulta Bitcoin (ERROR)', tiempoTotal, false);

        mostrarResultado('resultado-bitcoin', `
            <h3>❌ Error en la Consulta</h3>
            <p>No se pudo obtener el precio de Bitcoin.</p>
            <p><strong>Detalle:</strong> ${error.message}</p>
            <p><small>Asegúrate de tener conexión a Internet.</small></p>
        `, false);
    }
}

// Permitir envío con Enter
document.addEventListener('DOMContentLoaded', () => {
    const inputUSD = document.getElementById('usd-amount');
    if (inputUSD) {
        inputUSD.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') consultarBitcoin();
        });
    }
});

// ============================================================================
// SECCIÓN B: Consulta de información de Pokémon desde PokéAPI
// ============================================================================

/**
 * Consulta información de un Pokémon específico
 */
async function consultarPokemon() {
    const inputPokemon = document.getElementById('pokemon-name');
    const nombrePokemon = inputPokemon.value.trim().toLowerCase();

    // Validación de entrada
    if (!nombrePokemon) {
        mostrarResultado('resultado-pokemon',
            '<h3>Error</h3><p>Por favor, ingresa el nombre de un Pokémon.</p>',
            false);
        return;
    }

    // Iniciar medición de rendimiento
    const inicio = performance.now();

    try {
        // Realizar petición a PokéAPI
        const url = `https://pokeapi.co/api/v2/pokemon/${nombrePokemon}`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(response.status === 404
                ? 'Pokémon no encontrado'
                : `Error HTTP: ${response.status}`);
        }

        const data = await response.json();

        // Extraer información relevante
        const nombre = data.name.charAt(0).toUpperCase() + data.name.slice(1);
        const peso = (data.weight / 10).toFixed(1); // Convertir a kg
        const altura = (data.height / 10).toFixed(1); // Convertir a metros
        const tipos = data.types.map(t => t.type.name).join(', ');
        const sprite = data.sprites.front_default;

        // Finalizar medición
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        // Agregar métrica
        agregarMetrica('pokemon', 'Consulta Pokémon (PokéAPI)', tiempoTotal, true);

        // Mostrar resultado
        mostrarResultado('resultado-pokemon', `
            <h3>✅ Pokémon Encontrado</h3>
            ${sprite ? `<img src="${sprite}" alt="${nombre}" style="width: 96px; height: 96px;">` : ''}
            <p><strong>Nombre:</strong> ${nombre}</p>
            <p><strong>Peso:</strong> ${peso} kg</p>
            <p><strong>Altura:</strong> ${altura} m</p>
            <p><strong>Tipo(s):</strong> ${tipos}</p>
            <p><small>Tiempo de ejecución: ${tiempoTotal.toFixed(2)} ms</small></p>
        `);

    } catch (error) {
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('pokemon', 'Consulta Pokémon (ERROR)', tiempoTotal, false);

        mostrarResultado('resultado-pokemon', `
            <h3>❌ Error en la Consulta</h3>
            <p>No se pudo obtener información del Pokémon.</p>
            <p><strong>Detalle:</strong> ${error.message}</p>
            <p><small>Verifica que el nombre esté escrito correctamente.</small></p>
        `, false);
    }
}

// Permitir envío con Enter
document.addEventListener('DOMContentLoaded', () => {
    const inputPokemon = document.getElementById('pokemon-name');
    if (inputPokemon) {
        inputPokemon.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') consultarPokemon();
        });
    }
});

// ============================================================================
// SECCIÓN C: Procesamiento de archivos CSV
// ============================================================================

/**
 * Procesa un archivo CSV y suma la columna 'Cantidad'
 * @param {string} contenidoCSV - Contenido del archivo CSV como texto
 * @returns {Object} Objeto con el total, número de filas procesadas y datos
 */
function procesarContenidoCSV(contenidoCSV) {
    // Dividir el CSV en líneas
    const lineas = contenidoCSV.trim().split('\n');

    if (lineas.length < 2) {
        throw new Error('El archivo CSV está vacío o no tiene datos.');
    }

    // Obtener encabezados (primera línea)
    const encabezados = lineas[0].split(',').map(h => h.trim());

    // Buscar el índice de la columna 'Cantidad'
    const indiceCantidad = encabezados.findIndex(h =>
        h.toLowerCase() === 'cantidad' || h.toLowerCase() === 'quantity'
    );

    if (indiceCantidad === -1) {
        throw new Error('No se encontró la columna "Cantidad" en el CSV.');
    }

    // Sumar los valores de la columna 'Cantidad' y recolectar datos
    let total = 0;
    let filasValidas = 0;
    const filasDatos = [];

    for (let i = 1; i < lineas.length; i++) {
        const valores = lineas[i].split(',').map(v => v.trim());
        const cantidad = parseFloat(valores[indiceCantidad]);

        if (!isNaN(cantidad)) {
            total += cantidad;
            filasValidas++;
            filasDatos.push(valores);
        }
    }

    return {
        total,
        filasValidas,
        totalFilas: lineas.length - 1, // Excluir encabezados
        encabezados,
        filasDatos: filasDatos.slice(0, 10) // Primeras 10 filas
    };
}

/**
 * Procesa el archivo CSV local (ventas_locales.csv)
 */
async function procesarCSVLocal() {
    const inicio = performance.now();

    try {
        // Cargar el archivo local usando fetch
        const response = await fetch('ventas_locales.csv');

        if (!response.ok) {
            throw new Error('No se pudo cargar el archivo ventas_locales.csv');
        }

        const contenidoCSV = await response.text();
        const resultado = procesarContenidoCSV(contenidoCSV);

        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('csv', 'Procesamiento CSV Local', tiempoTotal, true);

        let htmlResultado = `
            <h3>✅ Archivo Procesado Exitosamente</h3>
            <p><strong>Archivo:</strong> ventas_locales.csv</p>
            <p><strong>Total de filas:</strong> ${resultado.totalFilas}</p>
            <p><strong>Filas con cantidad válida:</strong> ${resultado.filasValidas}</p>
            <p><strong>Suma total de Cantidad:</strong> ${resultado.total.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
            <p><small>Tiempo de ejecución: ${tiempoTotal.toFixed(2)} ms</small></p>
        `;

        // Mostrar tabla con datos procesados
        if (resultado.filasDatos && resultado.filasDatos.length > 0) {
            htmlResultado += `
                <h4 style="margin-top: 1.5rem;">📊 Datos procesados:</h4>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem; margin-top: 0.5rem;">
                        <thead>
                            <tr style="background-color: var(--primary-color); color: white;">
                                ${resultado.encabezados.map(col =>
                                    `<th style="padding: 0.5rem; border: 1px solid #ddd; text-align: left;">${col}</th>`
                                ).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${resultado.filasDatos.map((fila, idx) => `
                                <tr style="background-color: ${idx % 2 === 0 ? '#f8fafc' : 'white'};">
                                    ${fila.map(valor =>
                                        `<td style="padding: 0.5rem; border: 1px solid #ddd;">${valor}</td>`
                                    ).join('')}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <p style="margin-top: 0.5rem; font-size: 0.85rem; color: #64748b;"><em>Mostrando primeras ${resultado.filasDatos.length} filas de ${resultado.filasValidas} total</em></p>
            `;
        }

        mostrarResultado('resultado-csv', htmlResultado);

    } catch (error) {
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('csv', 'Procesamiento CSV Local (ERROR)', tiempoTotal, false);

        mostrarResultado('resultado-csv', `
            <h3>❌ Error al Procesar el Archivo</h3>
            <p><strong>Detalle:</strong> ${error.message}</p>
            <p><small>Asegúrate de que el archivo ventas_locales.csv esté en la misma carpeta.</small></p>
        `, false);
    }
}

/**
 * Procesa un archivo CSV subido por el usuario
 * @param {Event} event - Evento de cambio del input file
 */
function procesarCSVSubido(event) {
    const archivo = event.target.files[0];

    if (!archivo) {
        return;
    }

    // Validar que sea un archivo CSV
    if (!archivo.name.endsWith('.csv')) {
        mostrarResultado('resultado-csv', `
            <h3>❌ Formato Incorrecto</h3>
            <p>Por favor, sube un archivo con extensión .csv</p>
        `, false);
        return;
    }

    const inicio = performance.now();

    // Usar FileReader API para leer el archivo
    const reader = new FileReader();

    reader.onload = function(e) {
        try {
            const contenidoCSV = e.target.result;
            const resultado = procesarContenidoCSV(contenidoCSV);

            const fin = performance.now();
            const tiempoTotal = fin - inicio;

            agregarMetrica('csv', 'Procesamiento CSV Subido', tiempoTotal, true);

            let htmlResultado = `
                <h3>✅ Archivo Procesado Exitosamente</h3>
                <p><strong>Archivo:</strong> ${archivo.name}</p>
                <p><strong>Tamaño:</strong> ${(archivo.size / 1024).toFixed(2)} KB</p>
                <p><strong>Total de filas:</strong> ${resultado.totalFilas}</p>
                <p><strong>Filas con cantidad válida:</strong> ${resultado.filasValidas}</p>
                <p><strong>Suma total de Cantidad:</strong> ${resultado.total.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                <p><small>Tiempo de ejecución: ${tiempoTotal.toFixed(2)} ms</small></p>
            `;

            // Mostrar tabla con datos procesados
            if (resultado.filasDatos && resultado.filasDatos.length > 0) {
                htmlResultado += `
                    <h4 style="margin-top: 1.5rem;">📊 Datos procesados:</h4>
                    <div style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem; margin-top: 0.5rem;">
                            <thead>
                                <tr style="background-color: var(--primary-color); color: white;">
                                    ${resultado.encabezados.map(col =>
                                        `<th style="padding: 0.5rem; border: 1px solid #ddd; text-align: left;">${col}</th>`
                                    ).join('')}
                                </tr>
                            </thead>
                            <tbody>
                                ${resultado.filasDatos.map((fila, idx) => `
                                    <tr style="background-color: ${idx % 2 === 0 ? '#f8fafc' : 'white'};">
                                        ${fila.map(valor =>
                                            `<td style="padding: 0.5rem; border: 1px solid #ddd;">${valor}</td>`
                                        ).join('')}
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                    <p style="margin-top: 0.5rem; font-size: 0.85rem; color: #64748b;"><em>Mostrando primeras ${resultado.filasDatos.length} filas de ${resultado.filasValidas} total</em></p>
                `;
            }

            mostrarResultado('resultado-csv', htmlResultado);

        } catch (error) {
            const fin = performance.now();
            const tiempoTotal = fin - inicio;

            agregarMetrica('csv', 'Procesamiento CSV Subido (ERROR)', tiempoTotal, false);

            mostrarResultado('resultado-csv', `
                <h3>❌ Error al Procesar el Archivo</h3>
                <p><strong>Detalle:</strong> ${error.message}</p>
            `, false);
        }
    };

    reader.onerror = function() {
        mostrarResultado('resultado-csv', `
            <h3>❌ Error al Leer el Archivo</h3>
            <p>No se pudo leer el archivo seleccionado.</p>
        `, false);
    };

    reader.readAsText(archivo);
}

// ============================================================================
// SECCIÓN D: Ejecución de archivos SQL con sql.js
// ============================================================================

/**
 * Maneja la carga del archivo SQL
 */
document.addEventListener('DOMContentLoaded', () => {
    const sqlUpload = document.getElementById('sql-upload');

    if (sqlUpload) {
        sqlUpload.addEventListener('change', function(event) {
            const archivo = event.target.files[0];

            if (!archivo) {
                return;
            }

            // Validar que sea un archivo .sql
            if (!archivo.name.endsWith('.sql')) {
                mostrarResultado('resultado-sql', `
                    <h3>❌ Formato Incorrecto</h3>
                    <p>Por favor, sube un archivo con extensión .sql</p>
                `, false);
                return;
            }

            // Leer el archivo
            const reader = new FileReader();

            reader.onload = function(e) {
                const contenidoSQL = e.target.result;
                ejecutarSQLContenido(contenidoSQL, archivo.name, archivo.size);
            };

            reader.onerror = function() {
                mostrarResultado('resultado-sql', `
                    <h3>❌ Error al Leer el Archivo</h3>
                    <p>No se pudo leer el archivo seleccionado.</p>
                `, false);
            };

            reader.readAsText(archivo);
        });
    }
});

/**
 * Procesa el archivo SQL local (compras.sql)
 */
async function procesarSQLLocal() {
    const inicio = performance.now();

    try {
        // Cargar el archivo local usando fetch
        const response = await fetch('compras.sql');

        if (!response.ok) {
            throw new Error('No se pudo cargar el archivo compras.sql');
        }

        const contenidoSQL = await response.text();
        const blob = new Blob([contenidoSQL]);

        await ejecutarSQLContenido(contenidoSQL, 'compras.sql', blob.size);

    } catch (error) {
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('sql', 'Carga SQL Local (ERROR)', tiempoTotal, false);

        mostrarResultado('resultado-sql', `
            <h3>❌ Error al Cargar el Archivo</h3>
            <p><strong>Detalle:</strong> ${error.message}</p>
            <p><small>Asegúrate de que el archivo compras.sql esté en la misma carpeta.</small></p>
        `, false);
    }
}

/**
 * Ejecuta el contenido SQL usando sql.js
 * @param {string} contenidoSQL - Contenido del archivo SQL
 * @param {string} nombreArchivo - Nombre del archivo
 * @param {number} tamanoArchivo - Tamaño del archivo en bytes
 */
async function ejecutarSQLContenido(contenidoSQL, nombreArchivo, tamanoArchivo) {
    const inicio = performance.now();

    try {
        // Inicializar sql.js
        const SQL = await initSqlJs({
            locateFile: file => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/${file}`
        });

        // Crear base de datos en memoria
        const db = new SQL.Database();

        // Dividir el contenido en sentencias SQL individuales
        const sentencias = contenidoSQL
            .split(';')
            .map(s => s.trim())
            .filter(s => s.length > 0);

        let ultimoResultado = null;
        let sentenciasEjecutadas = 0;

        // Ejecutar cada sentencia
        for (let sentencia of sentencias) {
            try {
                const resultado = db.exec(sentencia);
                if (resultado.length > 0) {
                    ultimoResultado = resultado[0];
                }
                sentenciasEjecutadas++;
            } catch (error) {
                console.warn(`Error en sentencia: ${sentencia.substring(0, 50)}...`, error);
            }
        }

        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('sql', 'Ejecución de Script SQL', tiempoTotal, true);

        // Obtener lista de tablas creadas
        const tablas = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");

        // Mostrar el resultado
        let htmlResultado = `
            <h3>✅ Script SQL Ejecutado Exitosamente</h3>
            <p><strong>Archivo:</strong> ${nombreArchivo}</p>
            <p><strong>Tamaño:</strong> ${(tamanoArchivo / 1024).toFixed(2)} KB</p>
            <p><strong>Sentencias ejecutadas:</strong> ${sentenciasEjecutadas}</p>
            <p><strong>Tiempo de ejecución:</strong> ${tiempoTotal.toFixed(2)} ms</p>
        `;

        // Mostrar tablas creadas
        if (tablas.length > 0 && tablas[0].values.length > 0) {
            htmlResultado += `
                <h4 style="margin-top: 1.5rem;">📋 Tablas creadas:</h4>
                <div style="background: #f1f5f9; padding: 0.75rem; border-radius: 6px; margin-bottom: 1rem;">
                    ${tablas[0].values.map(t => `<span style="background: white; padding: 0.25rem 0.5rem; margin: 0.25rem; display: inline-block; border-radius: 4px; border: 1px solid #cbd5e1;">${t[0]}</span>`).join('')}
                </div>
            `;

            // Mostrar contenido de cada tabla
            htmlResultado += `<h4>📊 Datos procesados:</h4>`;

            for (let tabla of tablas[0].values) {
                const nombreTabla = tabla[0];
                const datosTabla = db.exec(`SELECT * FROM ${nombreTabla} LIMIT 5`);

                if (datosTabla.length > 0) {
                    const totalFilas = db.exec(`SELECT COUNT(*) as total FROM ${nombreTabla}`)[0].values[0][0];

                    htmlResultado += `
                        <div style="margin-bottom: 1.5rem;">
                            <h5 style="color: var(--primary-color); margin-bottom: 0.5rem;">🔹 ${nombreTabla} (${totalFilas} filas)</h5>
                            <div style="overflow-x: auto;">
                                <table style="width: 100%; border-collapse: collapse; font-size: 0.9rem;">
                                    <thead>
                                        <tr style="background-color: var(--primary-color); color: white;">
                                            ${datosTabla[0].columns.map(col =>
                                                `<th style="padding: 0.5rem; border: 1px solid #ddd; text-align: left;">${col}</th>`
                                            ).join('')}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${datosTabla[0].values.map((fila, idx) => `
                                            <tr style="background-color: ${idx % 2 === 0 ? '#f8fafc' : 'white'};">
                                                ${fila.map(valor =>
                                                    `<td style="padding: 0.5rem; border: 1px solid #ddd;">${valor !== null ? valor : '<span style="color: #94a3b8; font-style: italic;">NULL</span>'}</td>`
                                                ).join('')}
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                            <p style="margin-top: 0.5rem; font-size: 0.85rem; color: #64748b;"><em>Mostrando primeras 5 filas de ${totalFilas} total</em></p>
                        </div>
                    `;
                }
            }
        }

        // Si hay un resultado de SELECT final, mostrarlo
        if (ultimoResultado) {
            htmlResultado += `
                <h4 style="margin-top: 1.5rem;">📈 Resultado de la consulta final:</h4>
                <div style="overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; margin-top: 0.5rem;">
                        <thead>
                            <tr style="background-color: #059669; color: white;">
                                ${ultimoResultado.columns.map(col =>
                                    `<th style="padding: 0.5rem; border: 1px solid #ddd; text-align: left;">${col}</th>`
                                ).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${ultimoResultado.values.map((fila, idx) => `
                                <tr style="background-color: ${idx % 2 === 0 ? '#d1fae5' : 'white'};">
                                    ${fila.map(valor =>
                                        `<td style="padding: 0.5rem; border: 1px solid #ddd; font-weight: 500;">${valor !== null ? valor : 'NULL'}</td>`
                                    ).join('')}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <p style="margin-top: 0.5rem; font-size: 0.85rem; color: #64748b;"><em>${ultimoResultado.values.length} fila(s) en el resultado</em></p>
            `;
        }

        mostrarResultado('resultado-sql', htmlResultado);

        // Cerrar la base de datos
        db.close();

    } catch (error) {
        const fin = performance.now();
        const tiempoTotal = fin - inicio;

        agregarMetrica('sql', 'Ejecución de Script SQL (ERROR)', tiempoTotal, false);

        mostrarResultado('resultado-sql', `
            <h3>❌ Error al Ejecutar SQL</h3>
            <p><strong>Detalle:</strong> ${error.message}</p>
            <p><small>Verifica que el archivo SQL tenga una sintaxis válida de SQLite.</small></p>
        `, false);
    }
}
