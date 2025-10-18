-- Script SQL de ejemplo: Sistema de Compras
-- Base de datos SQLite en memoria

-- Crear tabla de categorías
CREATE TABLE IF NOT EXISTS categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT
);

-- Crear tabla de productos
CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    precio REAL NOT NULL,
    stock INTEGER DEFAULT 0,
    categoria_id INTEGER,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Crear tabla de compras
CREATE TABLE IF NOT EXISTS compras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    fecha_compra DATE DEFAULT CURRENT_DATE,
    total REAL NOT NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Insertar categorías
INSERT INTO categorias (nombre, descripcion) VALUES
    ('Electrónica', 'Dispositivos electrónicos y gadgets'),
    ('Hogar', 'Artículos para el hogar'),
    ('Ropa', 'Vestimenta y accesorios'),
    ('Alimentos', 'Comida y bebidas'),
    ('Deportes', 'Artículos deportivos');

-- Insertar productos
INSERT INTO productos (nombre, precio, stock, categoria_id) VALUES
    ('Laptop Dell XPS 15', 1299.99, 15, 1),
    ('Mouse Logitech MX Master', 99.99, 50, 1),
    ('Teclado Mecánico', 149.99, 30, 1),
    ('Monitor 4K 27"', 449.99, 20, 1),
    ('Sofá 3 plazas', 899.99, 5, 2),
    ('Mesa de comedor', 399.99, 8, 2),
    ('Lámpara LED', 49.99, 100, 2),
    ('Camiseta deportiva', 29.99, 200, 3),
    ('Pantalón jeans', 59.99, 150, 3),
    ('Zapatillas running', 119.99, 80, 3),
    ('Café premium 1kg', 24.99, 500, 4),
    ('Aceite de oliva', 15.99, 300, 4),
    ('Pasta italiana', 3.99, 1000, 4),
    ('Balón de fútbol', 39.99, 60, 5),
    ('Raqueta de tenis', 149.99, 25, 5),
    ('Bicicleta montaña', 599.99, 12, 5);

-- Insertar compras (simulando transacciones)
INSERT INTO compras (producto_id, cantidad, fecha_compra, total) VALUES
    (1, 2, '2025-01-15', 2599.98),
    (2, 5, '2025-01-16', 499.95),
    (3, 3, '2025-01-17', 449.97),
    (7, 10, '2025-01-18', 499.90),
    (8, 15, '2025-01-19', 449.85),
    (11, 20, '2025-01-20', 499.80),
    (13, 50, '2025-01-21', 199.50),
    (4, 1, '2025-01-22', 449.99),
    (10, 4, '2025-01-23', 479.96),
    (16, 2, '2025-01-24', 1199.98),
    (5, 1, '2025-01-25', 899.99),
    (14, 3, '2025-01-26', 119.97),
    (15, 2, '2025-01-27', 299.98),
    (6, 2, '2025-01-28', 799.98),
    (9, 8, '2025-01-29', 479.92),
    (12, 25, '2025-01-30', 399.75),
    (2, 10, '2025-02-01', 999.90),
    (7, 20, '2025-02-02', 999.80),
    (11, 30, '2025-02-03', 749.70),
    (8, 25, '2025-02-04', 749.75);

-- Consulta: Resumen de compras por categoría
SELECT
    c.nombre AS Categoria,
    COUNT(co.id) AS Total_Compras,
    SUM(co.cantidad) AS Productos_Vendidos,
    ROUND(SUM(co.total), 2) AS Ingresos_Totales,
    ROUND(AVG(co.total), 2) AS Promedio_Por_Compra
FROM compras co
INNER JOIN productos p ON co.producto_id = p.id
INNER JOIN categorias c ON p.categoria_id = c.id
GROUP BY c.nombre
ORDER BY Ingresos_Totales DESC;
