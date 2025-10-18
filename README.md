# 🚀 Aplicación de Ingesta de Datos - GitHub Pages

Aplicación web estática completa desarrollada con **HTML, CSS y JavaScript** para ser desplegada directamente en **GitHub Pages**.

## 📋 Descripción

Esta aplicación demuestra la ingesta de datos desde tres fuentes diferentes, con monitoreo de rendimiento en tiempo real:

1. **API REST (CoinGecko)**: Conversión de USD a Bitcoin
2. **API REST (PokéAPI)**: Información de Pokémon
3. **Archivo Local CSV**: Procesamiento de datos de ventas

## 🗂️ Estructura del Proyecto

```
Api/
├── index.html              # Página principal
├── style.css              # Estilos visuales
├── script.js              # Lógica de la aplicación
├── ventas_locales.csv     # Datos de ejemplo
└── README.md              # Este archivo
```

## 🛠️ Tecnologías Utilizadas

- **HTML5**: Estructura semántica
- **CSS3**: Diseño responsive con variables CSS
- **JavaScript ES6+**: Lógica de negocio
  - Fetch API para peticiones HTTP
  - FileReader API para lectura de archivos
  - Performance API para medición de rendimiento

## 🚀 Ejecución Local

### Opción 1: Abrir directamente
1. Descarga o clona el repositorio
2. Abre el archivo `index.html` en tu navegador preferido

### Opción 2: Servidor local (recomendado)
Para evitar problemas con CORS al cargar el archivo CSV:

**Con Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Con Node.js:**
```bash
npx http-server -p 8000
```

**Con PHP:**
```bash
php -S localhost:8000
```

Luego visita: `http://localhost:8000`

## 📦 Despliegue en GitHub Pages

### Paso 1: Crear un repositorio en GitHub
1. Ve a [GitHub](https://github.com) e inicia sesión
2. Clic en el botón **"New repository"**
3. Nombra tu repositorio (ejemplo: `app-ingesta-datos`)
4. Marca como **Public**
5. Clic en **"Create repository"**

### Paso 2: Subir los archivos

**Opción A - Interfaz web de GitHub:**
1. En tu repositorio, clic en **"Add file"** → **"Upload files"**
2. Arrastra todos los archivos del proyecto
3. Clic en **"Commit changes"**

**Opción B - Línea de comandos:**
```bash
cd /ruta/a/tu/proyecto
git init
git add .
git commit -m "Initial commit: Aplicación de ingesta de datos"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/app-ingesta-datos.git
git push -u origin main
```

### Paso 3: Habilitar GitHub Pages
1. En tu repositorio, ve a **Settings** (Configuración)
2. En el menú lateral, clic en **Pages**
3. En **Source**, selecciona:
   - Branch: **main**
   - Folder: **/ (root)**
4. Clic en **Save**
5. Espera 1-2 minutos

Tu aplicación estará disponible en:
```
https://TU_USUARIO.github.io/app-ingesta-datos/
```

## 📊 Funcionalidades

### Sección A: Conversión USD a Bitcoin
- **Fuente**: CoinGecko API
- **Entrada**: Monto en dólares (USD)
- **Salida**: Precio actual de BTC y equivalente en Bitcoin
- **Endpoint**: `https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd`

### Sección B: Información de Pokémon
- **Fuente**: PokéAPI
- **Entrada**: Nombre del Pokémon (en inglés)
- **Salida**: Nombre, peso, altura, tipos e imagen
- **Endpoint**: `https://pokeapi.co/api/v2/pokemon/{nombre}`

### Sección C: Procesamiento de CSV
- **Opción 1**: Procesar archivo `ventas_locales.csv` incluido
- **Opción 2**: Subir un archivo CSV personalizado
- **Requisito**: El CSV debe tener una columna llamada `Cantidad`
- **Salida**: Suma total de la columna `Cantidad`

### Panel de Métricas
Muestra para cada operación:
- Nombre de la operación
- Tiempo de ejecución en milisegundos
- Hora de ejecución

## 🧪 Pruebas de Rendimiento

### Herramientas del Navegador
1. Abre la aplicación en **Google Chrome**
2. Presiona `F12` para abrir DevTools
3. Ve a la pestaña **Performance**
4. Clic en **Record** y realiza operaciones
5. Analiza los resultados

### Google Lighthouse
1. En Chrome DevTools, ve a la pestaña **Lighthouse**
2. Selecciona las categorías:
   - ✅ Performance
   - ✅ Accessibility
   - ✅ Best Practices
   - ✅ SEO
3. Clic en **Analyze page load**
4. Revisa el informe generado

### Métricas esperadas
- **Tiempo de carga inicial**: < 1 segundo
- **Consulta API CoinGecko**: 200-500 ms
- **Consulta API PokéAPI**: 300-700 ms
- **Procesamiento CSV local**: < 50 ms
- **Procesamiento CSV subido**: < 100 ms (depende del tamaño)

## 📝 Formato del CSV Personalizado

Tu archivo CSV debe tener este formato:

```csv
Producto,Categoria,Cantidad,Precio
Producto 1,Categoría A,10,50.00
Producto 2,Categoría B,5,30.00
```

**Requisitos:**
- Primera fila con encabezados
- Una columna llamada `Cantidad` (case-insensitive)
- Valores numéricos en la columna Cantidad

## 🐛 Solución de Problemas

### El archivo CSV local no carga
**Causa**: Políticas CORS del navegador
**Solución**: Usa un servidor local (ver sección "Ejecución Local")

### La API de Bitcoin no responde
**Causa**: Límite de peticiones de CoinGecko
**Solución**: Espera unos minutos antes de volver a consultar

### Pokémon no encontrado
**Causa**: Nombre incorrecto
**Solución**: Usa nombres en inglés y minúsculas (ej: `pikachu`, `charizard`)

## 🎨 Personalización

### Cambiar colores
Edita las variables CSS en `style.css`:

```css
:root {
    --primary-color: #2563eb;    /* Color principal */
    --success-color: #10b981;    /* Color de éxito */
    --error-color: #ef4444;      /* Color de error */
}
```

### Agregar nuevas fuentes de datos
1. Crea una nueva sección en `index.html`
2. Agrega una función async en `script.js`
3. Usa `agregarMetrica()` para el monitoreo

## 📱 Responsive Design

La aplicación es completamente responsive:
- **Desktop**: Vista de tarjetas completa
- **Tablet**: Adaptación de márgenes
- **Mobile**: Diseño vertical optimizado

## 🔒 Seguridad

- No se almacenan datos sensibles
- No se requiere autenticación
- Las APIs públicas no requieren API keys
- Los archivos CSV se procesan localmente en el navegador

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## 🤝 Contribuciones

Las contribuciones son bienvenidas:
1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📞 Soporte

Si encuentras algún problema:
1. Revisa la sección "Solución de Problemas"
2. Abre un issue en GitHub
3. Incluye:
   - Navegador y versión
   - Descripción del error
   - Pasos para reproducir

## 🌟 Características Destacadas

- ✅ **100% estático**: Sin backend, sin base de datos
- ✅ **Zero configuración**: Funciona sin instalación
- ✅ **Despliegue gratis**: GitHub Pages sin costo
- ✅ **Monitoreo en tiempo real**: Performance API nativa
- ✅ **Responsive**: Funciona en todos los dispositivos
- ✅ **APIs públicas**: Sin necesidad de API keys

---

**Desarrollado para demostración de ingesta de datos y despliegue en GitHub Pages**
