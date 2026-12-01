-- ============================================================
--  BASE DE DATOS — Panadería Giorgini
--  Generado a partir del listado de insumos y proveedores
-- ============================================================

-- ── TABLAS ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS categorias (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  descripcion VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS proveedores (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  rubro      VARCHAR(100),
  telefono   VARCHAR(50),
  email      VARCHAR(100),
  dias_entrega VARCHAR(100),
  horario    VARCHAR(100),
  notas      VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS productos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(150) NOT NULL,
  categoria_id    INT,
  proveedor_id    INT,
  unidad          ENUM('kg','litros','unidades','gramos','bolsa','caja','bidón','fardo','balde','lata','pieza') NOT NULL,
  presentacion    VARCHAR(100),
  stock_actual    DECIMAL(10,2) DEFAULT 0,
  stock_minimo    DECIMAL(10,2) DEFAULT 0,
  notas           TEXT,
  activo          TINYINT(1) DEFAULT 1,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id),
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
);

CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nombre     VARCHAR(100) NOT NULL,
  usuario    VARCHAR(50)  NOT NULL UNIQUE,
  password   VARCHAR(255) NOT NULL,
  rol        ENUM('administrador','operario') NOT NULL,
  turno      ENUM('mañana','tarde','noche','completo') DEFAULT 'completo',
  activo     TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS movimientos (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  producto_id     INT NOT NULL,
  tipo            ENUM('entrada','salida') NOT NULL,
  motivo          VARCHAR(100),
  cantidad        DECIMAL(10,2) NOT NULL,
  unidad          VARCHAR(50),
  proveedor_id    INT,
  lote            VARCHAR(50),
  fecha_ingreso   DATE,
  fecha_vencimiento DATE,
  observaciones   TEXT,
  usuario_id      INT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (producto_id)  REFERENCES productos(id),
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id),
  FOREIGN KEY (usuario_id)   REFERENCES usuarios(id)
);

-- ── CATEGORÍAS ──────────────────────────────────────────────

INSERT INTO categorias (nombre, descripcion) VALUES
  ('Harinas',                 'Harinas de trigo y cereales'),
  ('Almacén',                 'Lácteos, fiambres, aceites y productos de almacén'),
  ('Pastelería',              'Chocolates, dulces, cremas y repostería'),
  ('Frutos secos y semillas', 'Nueces, pistachos, sésamo, lino y semillas varias'),
  ('Insumos',                 'Packaging, bolsas, cajas y materiales de embalaje'),
  ('Limpieza',                'Productos de limpieza e higiene'),
  ('Verduras y frutas',       'Frescos y congelados'),
  ('Otros',                   'Agua, huevos, hielo y varios');

-- ── PROVEEDORES ─────────────────────────────────────────────

INSERT INTO proveedores (nombre, rubro, notas) VALUES
  ('San Nicolás',           'Almacén / lácteos / fiambres',   NULL),
  ('San Gabriel',           'Pastelería / azúcares / cremas',  'Levadura también disponible aquí'),
  ('Almasa',                'Harinas especiales / conservas',   NULL),
  ('Harituc',               'Harinas / sal / grasa',           NULL),
  ('Galia',                 'Levadura',                        'Alternativa a San Gabriel'),
  ('Distri Roca',           'Chocolates especiales',           NULL),
  ('Isidro',                'Especias / semillas / aceites',   NULL),
  ('Pablo González',        'Frutos secos',                    NULL),
  ('Altieri',               'Semillas / pasas / fécula',       NULL),
  ('Tolva',                 'Harinas especiales',              NULL),
  ('Packing Envases',       'Insumos / packaging',             NULL),
  ('Pulpo Azul',            'Limpieza',                        'Pedir Lun-Sáb hasta las 9:30hs para entrega el mismo día'),
  ('De Todo un Poco',       'Repostería',                      NULL),
  ('Kokomora',              'Verduras y frutas',               NULL),
  ('Lupita',                'Frutos congelados',               'Consultar a Denis'),
  ('Boa Terra',             'Verduras y frutas',               NULL),
  ('Cimes',                 'Agua',                            NULL),
  ('Ramón',                 'Huevos',                          NULL),
  ('Buby',                  'Hielo',                          NULL),
  ('Mariano Salaz Araoz',   'Rollo fiscal',                    NULL);

-- ── PRODUCTOS ───────────────────────────────────────────────
-- stock_minimo en base a las observaciones de Germán
-- (unidad base: la unidad indicada en "presentación")

-- HARINAS (categoria_id = 1)
INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_minimo, notas) VALUES
  ('Harina Cañuelas 000',         1, 4, 'bolsa', 'Bolsa x 25kg',  140, 'Consumo 15-20 bolsas/día, 140/semana'),
  ('Harina Integral Cañuelas',    1, 4, 'bolsa', 'Bolsa x 25kg',  15,  'Consumo 2 bolsas/día, 15/semana'),
  ('Harina Gastaldi 0000',        1, 4, 'bolsa', 'Bolsa x 25kg',  7,   'Consumo ~1 bolsa/día'),
  ('Harina Campodonico Pizza',    1, 3, 'bolsa', 'Bolsa x 25kg',  7,   'Consumo ~1 bolsa/día'),
  ('Harina Campodonico Raíces',   1, 3, 'bolsa', 'Bolsa x 25kg',  1,   'Solo uso de Juan, 1 bolsa/semana aprox'),
  ('Harina Campodonico Pan dulce',1, 3, 'bolsa', 'Bolsa x 25kg',  1,   NULL),
  ('Harina de Centeno',           1, 7, 'bolsa', NULL,             2,   'Mantener 2 bolsas/día en depósito'),
  ('Harina de Trigo Sarraceno',   1, 10,'kg',    'A granel',       5,   'Consumo ~5kg/semana según requerimiento'),
  ('Semolín Cañuelas',            1, 4, 'bolsa', 'Bolsa x 25kg',  1,   NULL);

-- ALMACÉN (categoria_id = 2)
INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_minimo, notas) VALUES
  ('Aceite. Bidón 5Lt',           2, 1, 'bidón',  'Caja x 4 bidones',  12,  'Mantener 12-16 bidones/día'),
  ('Aceite de Oliva',             2, 7, 'unidades','Botella x 1Lt',      3,  'Mantener 3 botellas/día en depósito'),
  ('Aceitunas',                   2, 1, 'bidón',  'Bidón x 5kg',         1,  'Pedir con stock de 1 bidón'),
  ('Leche entera Ilolay',         2, 1, 'fardo',  'Fardo x 12 unidades',20,  'Mantener ~20 fardos/semana'),
  ('Leche descremada Ilolay',     2, 1, 'fardo',  'Fardo x 12 unidades', 5,  'Mantener ~5 fardos/semana'),
  ('Manteca pilón 5kg',           2, 1, 'pieza',  'Pilón x 5kg',         8,  'Consultar a Matías. Consumo 8-12 pilones/día'),
  ('Jamón cocido Piamontesa',     2, 1, 'pieza',  '1 pieza',             1,  'Consultar Juan'),
  ('Jamón crudo Don Jorge',       2, 1, 'kg',     'x 1kg',               1,  NULL),
  ('Lomito ahumado feteado',      2, 1, 'pieza',  NULL,                  1,  'Consultar Juan'),
  ('Mozzarella Orcovi',           2, 1, 'pieza',  'En cilindro',         1,  'Consultar Juan'),
  ('Queso Tybo Ilolay feteado',   2, 1, 'pieza',  '1 pieza',             1,  'Consultar Juan'),
  ('Queso Tybo Ilolay entero',    2, 1, 'pieza',  '1 pieza entera',      6,  'Mantener 6-8 piezas/día'),
  ('Queso Roquefort',             2, 1, 'pieza',  NULL,                  1,  'Consultar Juan'),
  ('Queso Finlandia',             2, 1, 'unidades','Sachet x 2kg',        2,  'Mantener 2 unidades/día'),
  ('Salame Piamontesa',           2, 1, 'kg',     'x 1kg',               1,  'Consultar Juan'),
  ('Sal Doña Emma',               2, 4, 'bolsa',  NULL,                  1,  'Consumo ~1 bolsa cada 2 días'),
  ('Grasa Chipaca',               2, 4, 'caja',   'Caja x 10kg',         1,  'Consumo ~1 caja/día'),
  ('Tomate triturado Riojanita',  2, 2, 'lata',   'Lata x 8kg',          7,  'Consumo ~1 lata/día'),
  ('Latas de choclo en grano',    2, 3, 'lata',   'x 800gr',             4,  'Mantener ~4 latas/semana'),
  ('Latas de choclo cremoso',     2, 3, 'lata',   'x 300gr',             8,  'Mantener ~8 latas/semana'),
  ('Huevos',                      2,18, 'unidades',NULL,                 60,  'Consultar con Ramón'),
  ('Hielo',                       2,19, 'unidades',NULL,                  1,  NULL),
  ('Agua Cimes',                  2,17, 'unidades',NULL,                  1,  NULL);

-- PASTELERÍA (categoria_id = 3)
INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_minimo, notas) VALUES
  ('Dulce de leche Cerro Tucumano',3, 1, 'unidades','x 10kg',              2,  'Mantener 2-3 unidades/día'),
  ('Dulce de leche Latata',        3, 1, 'unidades','Lata',                2,  'Mantener 2-3 unidades/día'),
  ('Dulce de leche Vacalin',       3, 2, 'balde',  'x 4-5Lt',              4,  'Mantener 4-5 baldes/semana'),
  ('Dulce de Membrillo Riojanita', 3, 3, 'kg',     'x 5kg',               15,  'Mantener 15-20kg/semana'),
  ('Crema de leche Tonadita/Ramolac',3,2,'balde',  'x 4-5Lt',              7,  'Consumo ~1 balde/día'),
  ('Crema de leche Milkaut',       3, 2, 'balde',  'x 4-5Lt',              4,  'Solo pastelería, ~4 baldes/semana'),
  ('Nutella',                      3, 1, 'caja',   'Caja x 2 baldes 3kg',  2,  'Mantener 2 cajas/semana'),
  ('Queso crema Cremato/Patagonia',3, 2, 'unidades','Pouch/Sachet',         3,  '3-4 sachet/semana'),
  ('Cacao amargo',                 3, 2, 'kg',     NULL,                   4,  'Mantener ~4kg/semana'),
  ('Chips choco semiamargo Alpino',3, 2, 'kg',     'Bolsa x 1kg',          4,  'Solo Juan para pan dulce, ~4kg/semana'),
  ('Pins choco blanco Alpino',     3, 2, 'kg',     'Bolsa x 1kg',          6,  'Mantener ~6kg/semana'),
  ('Chocolate en trozo Alpino',    3, 2, 'caja',   'Caja',                 2,  'Consumo ~2 cajas/semana'),
  ('Chocolate semiamargo p/baño',  3, 2, 'caja',   'Tableta x 500gr',      2,  'Mantener 2-3 cajas/semana'),
  ('Chocolate Misky p/taza',       3, 6, 'caja',   'Caja x 10 tabletas',   2,  'Pedir 6 cajas con stock mín de 2 en depósito'),
  ('Azúcar blanca Ledesma',        3, 3, 'bolsa',  'Bolsa x 10kg (fardo)', 1,  'Poco consumo. Solo Yerba Buena'),
  ('Azúcar blanca',                3, 2, 'bolsa',  'Bolsa x 50kg',         4,  'Mantener ~4 bolsas/semana'),
  ('Azúcar impalpable Keuken',     3, 2, 'bolsa',  'Bolsa x 5kg',          5,  'Mantener ~5 bolsas/semana'),
  ('Azúcar negra',                 3, 2, 'kg',     NULL,                  15,  'Mantener ~15kg/semana'),
  ('Azúcar rubia',                 3, 2, 'kg',     NULL,                  10,  'Mantener ~10kg/semana'),
  ('Edulcorante',                  3, 1, 'caja',   NULL,                   3,  'Mantener ~3 cajas/día'),
  ('Esencia de vainilla',          3, 2, 'bidón',  'Bidón grande',         3,  'Consumo ~3 bidones/semana'),
  ('Fécula de maíz (Maizena)',     3, 2, 'bolsa',  'Bolsa x 20-25kg',      2,  'Consumo ~2 bolsas/semana'),
  ('Fécula de mandioca',           3, 9, 'bolsa',  NULL,                   1,  'Mantener 1 bolsa/día en depósito'),
  ('Pasta de maní Boris',          3, 2, 'balde',  'Pote x 4kg',           2,  'Mantener 2 baldes/semana'),
  ('Polvo para hornear',           3, 2, 'bolsa',  'Bolsa x 500gr',        6,  'Mantener 3-4kg/semana = 6-8 bolsas'),
  ('Durazno en lata',              3, 1, 'lata',   'x fardo',              1,  'Mantener ~1 fardo/semana');

-- FRUTOS SECOS Y SEMILLAS (categoria_id = 4)
INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_minimo, notas) VALUES
  ('Nueces',                 4, 8, 'kg',   'Bolsa x 10kg', 10,  'Mantener ~10kg/semana según producción'),
  ('Pistachos pelados',      4, 8, 'kg',   'Bolsa x 1kg',   3,  'Mantener ~3kg/semana'),
  ('Mix de semillas',        4, 7, 'bolsa','Bolsa x 25kg',   2,  'Mantener 2 bolsas/día en depósito'),
  ('Semillas de sésamo negro',4,7, 'kg',   NULL,             1,  'Mantener 1kg/día en depósito'),
  ('Semillas de sésamo integral',4,7,'kg', NULL,             1,  'Mantener 1kg/día en depósito'),
  ('Semillas de lino',       4, 7, 'kg',   NULL,             1,  NULL),
  ('Semillas de amapola',    4, 9, 'kg',   NULL,             0.5,'Consumo ~0.5kg cada 2 semanas'),
  ('Semillas de zapallo',    4, 9, 'kg',   NULL,             2,  'Consumo ~2kg/semana'),
  ('Pasas de uva sin semillas',4,9,'caja', 'Caja x 10kg',    1,  'Consumo ~1 caja/semana según producción'),
  ('Romero a granel',        4, 7, 'kg',   NULL,             0.5,'Mantener ~500gr/semana para focaccia'),
  ('Orégano a granel',       4, 7, 'kg',   NULL,             0.5,NULL),
  ('Canela molida',          4, 7, 'kg',   'Bolsa x 1kg',    3,  'Consumo ~3kg/semana');

-- INSUMOS / PACKAGING (categoria_id = 5)
INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_minimo, notas) VALUES
  ('Bandeja plástica n°102',         5,11,'unidades',NULL,  50, NULL),
  ('Bandeja plástica n°103',         5,11,'unidades',NULL,  50, NULL),
  ('Bandeja plástica n°105 rectangular',5,11,'unidades',NULL,50, NULL),
  ('Bandeja cartón n°2 (chica)',     5,11,'unidades',NULL,  50, NULL),
  ('Bandeja cartón n°4 (mediana)',   5,11,'unidades',NULL,  50, NULL),
  ('Bandeja cartón n°6 (grande)',    5,11,'unidades',NULL,  50, NULL),
  ('Bobina papel kraft 60cm',        5,11,'unidades',NULL,   1, 'Pedir si no hay bobina encerada con logo'),
  ('Bolsas papel kraft baguettes n°100',5,11,'unidades','x bulto',1,NULL),
  ('Bolsas polipropileno 20x30',     5,11,'unidades',NULL, 100, NULL),
  ('Bolsas polipropileno 25x45',     5,11,'unidades',NULL, 100, NULL),
  ('Bolsa polipropileno 35x45',      5,11,'unidades',NULL, 100, NULL),
  ('Bolsa camiseta blanca 45x60',    5,11,'unidades',NULL, 100, NULL),
  ('Bolsa camiseta blanca 60x80',    5,11,'unidades',NULL,  50, NULL),
  ('Bolsa de arranque 35x45',        5,11,'unidades',NULL,  50, NULL),
  ('Bolsa de arranque 60x90',        5,11,'unidades',NULL,  50, NULL),
  ('Bolsa papel kraft n°6',          5,11,'unidades',NULL,  50, NULL),
  ('Caja n°2328 (cookies)',          5,11,'unidades',NULL,  20, NULL),
  ('Caja n°40x30x30',               5,11,'unidades',NULL,  20, NULL),
  ('Caja n°50x40x30 (focaccia)',     5,11,'unidades',NULL,  20, NULL),
  ('Bandeja telgopor para pizzas',   5,11,'unidades',NULL,  30, NULL),
  ('Bandeja aluminio tarta p15',     5,11,'unidades',NULL,  20, NULL),
  ('Folex',                          5,11,'unidades',NULL,   5, NULL),
  ('Precintos',                      5,11,'unidades',NULL,  50, NULL),
  ('Guantes nitrilo negros talle L', 5,11,'caja',   'x caja',1, NULL),
  ('Rollo de film',                  5,11,'unidades',NULL,   2, NULL),
  ('Rollo papel manteca',            5,11,'unidades',NULL,   2, NULL),
  ('Removedores de madera',          5,11,'unidades',NULL,  20, NULL),
  ('Pote cuadrado pet 480cc',        5,11,'unidades',NULL,  20, NULL);

-- LIMPIEZA (categoria_id = 6)
INSERT INTO productos (nombre, categoria_id, proveedor_id, unidad, presentacion, stock_minimo, notas) VALUES
  ('Alcohol',                    6,12,'bidón', 'x bidón',  1, 'Consultar a Clara o Rosita'),
  ('Bobina papel manos',         6,12,'unidades',NULL,      2, NULL),
  ('Bolsas consorcio negras 80x110',6,12,'unidades',NULL,  10, NULL),
  ('Bolsas consorcio negras 60x80', 6,12,'unidades',NULL,  10, NULL),
  ('Desengrasante amoniacal',    6,12,'bidón', 'x 5Lt',    1, NULL),
  ('Desodorante para piso',      6,12,'bidón', 'x 5Lt',    1, NULL),
  ('Detergente',                 6,12,'bidón', 'x 5Lt',    1, NULL),
  ('Jabón para manos',           6,12,'bidón', NULL,        1, NULL),
  ('Lavandina',                  6,12,'bidón', 'x 5Lt',    1, NULL),
  ('Papel higiénico',            6,12,'unidades','Bulto x 300m',1,NULL),
  ('Toallas intercaladas papel', 6,12,'caja',  NULL,        1, NULL),
  ('Virulana',                   6,12,'unidades',NULL,      2, NULL);

-- ── USUARIOS ────────────────────────────────────────────────

INSERT INTO usuarios (nombre, usuario, password, rol, turno) VALUES
  ('Germán Encargado', 'german.admin',   MD5('admin1234'), 'administrador', 'completo'),
  ('Admin 2',          'admin2',         MD5('admin1234'), 'administrador', 'completo'),
  ('Jaz',              'jaz.operario',   MD5('op1234'),    'operario',      'mañana'),
  ('Majo',             'majo.operario',  MD5('op1234'),    'operario',      'tarde');

-- ── MOTIVOS PARAMETRIZADOS ──────────────────────────────────

CREATE TABLE IF NOT EXISTS motivos_entrada (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS motivos_salida (
  id     INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL
);

INSERT INTO motivos_entrada (nombre) VALUES
  ('Compra a proveedor'),
  ('Muestra de proveedor'),
  ('Devolución'),
  ('Otro');

INSERT INTO motivos_salida (nombre) VALUES
  ('Producción'),
  ('Descarte'),
  ('Contaminación'),
  ('Vencimiento'),
  ('Derrame / rotura'),
  ('Otro');
