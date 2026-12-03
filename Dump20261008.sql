-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: giorgini_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'Harinas','Harinas de trigo y cereales'),(2,'Almacén','Lácteos, fiambres, aceites y productos de almacén'),(3,'Pastelería','Chocolates, dulces, cremas y repostería'),(4,'Frutos secos y semillas','Nueces, pistachos, sésamo, lino y semillas varias'),(5,'Insumos','Packaging, bolsas, cajas y materiales de embalaje'),(6,'Limpieza','Productos de limpieza e higiene'),(7,'Verduras y frutas','Frescos y congelados'),(8,'Otros','Agua, huevos, hielo y varios');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lotes`
--

DROP TABLE IF EXISTS `lotes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lotes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `producto_id` int NOT NULL,
  `proveedor_id` int DEFAULT NULL,
  `lote` varchar(50) DEFAULT NULL,
  `cantidad_inicial` decimal(10,2) NOT NULL,
  `cantidad_restante` decimal(10,2) NOT NULL,
  `fecha_ingreso` date DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `movimiento_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `proveedor_id` (`proveedor_id`),
  KEY `movimiento_id` (`movimiento_id`),
  KEY `idx_lotes_producto` (`producto_id`),
  CONSTRAINT `lotes_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CONSTRAINT `lotes_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `lotes_ibfk_3` FOREIGN KEY (`movimiento_id`) REFERENCES `movimientos` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lotes`
--

LOCK TABLES `lotes` WRITE;
/*!40000 ALTER TABLE `lotes` DISABLE KEYS */;
INSERT INTO `lotes` VALUES (1,2,4,'RFG-345',20.00,0.00,'2026-07-16','2028-06-22',1,'2026-07-16 21:13:44'),(2,2,4,'FGA-234',50.00,0.00,'2026-07-16','2026-07-31',2,'2026-07-16 21:14:34'),(3,1,4,'DFG-555',80.00,80.00,'2026-07-20','2028-02-24',3,'2026-07-20 23:33:56'),(4,27,1,'dfg-678',20.00,20.00,'2026-07-23','2026-07-24',4,'2026-07-23 20:16:22'),(5,5,3,'sdr-980',60.00,45.00,'2026-07-23','2026-07-23',5,'2026-07-23 20:19:37'),(6,5,3,'Drt-532',60.00,60.00,'2026-07-23','2026-07-26',6,'2026-07-23 20:23:28'),(7,2,4,'Sdg-899',20.00,0.00,'2026-07-23','2026-07-30',7,'2026-07-23 20:25:04'),(8,1,4,'ERT-798',25.00,30.00,'2026-07-23','2026-12-31',10,'2026-07-23 20:45:05'),(9,2,4,'JAZ-786',25.00,10.00,'2026-07-23','2026-11-18',11,'2026-07-23 20:46:09'),(10,48,2,'SCV-567',2.00,2.00,'2026-07-23','2026-07-30',12,'2026-07-23 22:17:42'),(13,7,7,'Sdrf445',80.00,80.00,'2026-07-30','2026-08-08',17,'2026-07-31 02:20:48'),(14,3,4,'SDSFsdsd-564748',80.00,80.00,'2026-08-15','2026-08-29',18,'2026-08-15 21:41:41'),(15,6,3,'sem1agosto',90.00,90.00,'2026-08-15','2026-11-15',19,'2026-08-15 21:51:04');
/*!40000 ALTER TABLE `lotes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `motivos_entrada`
--

DROP TABLE IF EXISTS `motivos_entrada`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `motivos_entrada` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `motivos_entrada`
--

LOCK TABLES `motivos_entrada` WRITE;
/*!40000 ALTER TABLE `motivos_entrada` DISABLE KEYS */;
INSERT INTO `motivos_entrada` VALUES (1,'Compra a proveedor'),(2,'Muestra de proveedor'),(3,'Devolución'),(4,'Otro');
/*!40000 ALTER TABLE `motivos_entrada` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `motivos_salida`
--

DROP TABLE IF EXISTS `motivos_salida`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `motivos_salida` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `motivos_salida`
--

LOCK TABLES `motivos_salida` WRITE;
/*!40000 ALTER TABLE `motivos_salida` DISABLE KEYS */;
INSERT INTO `motivos_salida` VALUES (1,'Producción'),(2,'Descarte'),(3,'Contaminación'),(4,'Vencimiento'),(5,'Derrame / rotura'),(6,'Otro');
/*!40000 ALTER TABLE `motivos_salida` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `movimientos`
--

DROP TABLE IF EXISTS `movimientos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `movimientos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `producto_id` int NOT NULL,
  `tipo` enum('entrada','salida') NOT NULL,
  `motivo` varchar(100) DEFAULT NULL,
  `cantidad` decimal(10,2) NOT NULL,
  `unidad` varchar(50) DEFAULT NULL,
  `proveedor_id` int DEFAULT NULL,
  `lote` varchar(50) DEFAULT NULL,
  `fecha_ingreso` date DEFAULT NULL,
  `fecha_vencimiento` date DEFAULT NULL,
  `observaciones` text,
  `usuario_id` int DEFAULT NULL,
  `operario_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `producto_id` (`producto_id`),
  KEY `proveedor_id` (`proveedor_id`),
  KEY `usuario_id` (`usuario_id`),
  KEY `operario_id` (`operario_id`),
  CONSTRAINT `movimientos_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CONSTRAINT `movimientos_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`),
  CONSTRAINT `movimientos_ibfk_3` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `movimientos_ibfk_4` FOREIGN KEY (`operario_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `movimientos`
--

LOCK TABLES `movimientos` WRITE;
/*!40000 ALTER TABLE `movimientos` DISABLE KEYS */;
INSERT INTO `movimientos` VALUES (1,2,'entrada','Compra a proveedor',20.00,NULL,4,'RFG-345','2026-07-16','2028-06-22','',1,NULL,'2026-07-16 21:13:44'),(2,2,'entrada','Compra a proveedor',50.00,NULL,4,'FGE-234','2026-07-16','2026-07-31','',1,NULL,'2026-07-16 21:14:34'),(3,1,'entrada','Compra a proveedor',80.00,NULL,4,'DFG-555','2026-07-20','2027-07-20','',1,NULL,'2026-07-20 23:33:56'),(4,27,'entrada','Compra a proveedor',20.00,NULL,1,'dfg-678','2026-07-23','2026-07-24','',1,NULL,'2026-07-23 20:16:22'),(5,5,'entrada','Compra a proveedor',60.00,NULL,3,'sdr-980','2026-07-23','2026-07-23','',1,NULL,'2026-07-23 20:19:37'),(6,5,'entrada','Compra a proveedor',60.00,NULL,3,'Drt-532','2026-07-23','2026-07-26','',1,NULL,'2026-07-23 20:23:28'),(7,2,'entrada','Otro',20.00,NULL,4,'Sdg-899','2026-07-23','2026-07-30','',1,NULL,'2026-07-23 20:25:04'),(8,2,'salida','Producción',30.00,NULL,NULL,NULL,'2026-07-23',NULL,'',1,3,'2026-07-23 20:34:03'),(9,5,'salida','Producción',15.00,NULL,NULL,NULL,'2026-07-23',NULL,'',1,3,'2026-07-23 20:35:34'),(10,1,'entrada','Otro',25.00,NULL,4,'ERT-798','2026-07-23','2026-11-23','',1,NULL,'2026-07-23 20:45:05'),(11,2,'entrada','Otro',25.00,NULL,4,'JAZ-786','2026-07-23','2026-11-18','',1,NULL,'2026-07-23 20:46:09'),(12,48,'entrada','Compra a proveedor',2.00,NULL,2,'SCV-567','2026-07-23','2026-07-30','',1,NULL,'2026-07-23 22:17:42'),(13,2,'salida','Producción',75.00,NULL,NULL,NULL,'2026-07-30',NULL,'',1,3,'2026-07-31 00:15:00'),(14,3,'entrada','Compra a proveedor',80.00,NULL,4,'sdg7578','2026-07-30','2026-08-09','',1,NULL,'2026-07-31 00:17:04'),(15,3,'entrada','Compra a proveedor',50.00,NULL,4,'wer3456','2026-07-30','2026-08-01','',1,NULL,'2026-07-31 00:17:49'),(16,3,'salida','Producción',30.00,NULL,NULL,NULL,'2026-07-30',NULL,'',1,4,'2026-07-31 00:18:46'),(17,7,'entrada','Compra a proveedor',80.00,NULL,7,'Sdrf445','2026-07-30','2026-08-08','',3,NULL,'2026-07-31 02:20:48'),(18,3,'entrada','Compra a proveedor',80.00,NULL,4,'SDSFsdsd-564748','2026-08-15','2026-08-29','',1,NULL,'2026-08-15 21:41:41'),(19,6,'entrada','Compra a proveedor',90.00,NULL,3,'sem1agosto','2026-08-15','2026-11-15','',1,NULL,'2026-08-15 21:51:04');
/*!40000 ALTER TABLE `movimientos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `producto_proveedor`
--

DROP TABLE IF EXISTS `producto_proveedor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `producto_proveedor` (
  `producto_id` int NOT NULL,
  `proveedor_id` int NOT NULL,
  PRIMARY KEY (`producto_id`,`proveedor_id`),
  KEY `proveedor_id` (`proveedor_id`),
  CONSTRAINT `producto_proveedor_ibfk_1` FOREIGN KEY (`producto_id`) REFERENCES `productos` (`id`),
  CONSTRAINT `producto_proveedor_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `producto_proveedor`
--

LOCK TABLES `producto_proveedor` WRITE;
/*!40000 ALTER TABLE `producto_proveedor` DISABLE KEYS */;
INSERT INTO `producto_proveedor` VALUES (10,1),(12,1),(13,1),(14,1),(15,1),(16,1),(17,1),(18,1),(19,1),(27,1),(28,1),(33,1),(46,1),(52,1),(29,2),(31,2),(32,2),(34,2),(35,2),(36,2),(37,2),(38,2),(39,2),(42,2),(43,2),(44,2),(45,2),(47,2),(48,2),(50,2),(51,2),(4,3),(5,3),(6,3),(22,3),(23,3),(30,3),(41,3),(1,4),(2,4),(3,4),(9,4),(20,4),(21,4),(105,5),(40,6),(7,7),(11,7),(55,7),(56,7),(57,7),(58,7),(62,7),(63,7),(64,7),(53,8),(54,8),(49,9),(59,9),(60,9),(61,9),(8,10),(65,11),(66,11),(67,11),(68,11),(69,11),(70,11),(71,11),(72,11),(73,11),(74,11),(75,11),(76,11),(77,11),(78,11),(79,11),(80,11),(81,11),(82,11),(83,11),(84,11),(85,11),(86,11),(87,11),(88,11),(89,11),(90,11),(91,11),(92,11),(93,12),(94,12),(95,12),(96,12),(97,12),(98,12),(99,12),(100,12),(101,12),(102,12),(103,12),(104,12),(26,17),(24,18),(25,19);
/*!40000 ALTER TABLE `producto_proveedor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `productos`
--

DROP TABLE IF EXISTS `productos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `productos` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `categoria_id` int DEFAULT NULL,
  `proveedor_id` int DEFAULT NULL,
  `unidad` enum('kg','litros','unidades','gramos','bolsa','caja','bidón','fardo','balde','lata','pieza') NOT NULL,
  `presentacion` varchar(100) DEFAULT NULL,
  `stock_actual` decimal(10,2) DEFAULT '0.00',
  `stock_minimo` decimal(10,2) DEFAULT '0.00',
  `fecha_vencimiento` date DEFAULT NULL,
  `notas` text,
  `activo` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `categoria_id` (`categoria_id`),
  KEY `proveedor_id` (`proveedor_id`),
  CONSTRAINT `productos_ibfk_1` FOREIGN KEY (`categoria_id`) REFERENCES `categorias` (`id`),
  CONSTRAINT `productos_ibfk_2` FOREIGN KEY (`proveedor_id`) REFERENCES `proveedores` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=106 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `productos`
--

LOCK TABLES `productos` WRITE;
/*!40000 ALTER TABLE `productos` DISABLE KEYS */;
INSERT INTO `productos` VALUES (1,'Harina Cañuelas 000',1,4,'bolsa',NULL,110.00,150.00,NULL,NULL,1),(2,'Harina Integral Cañuelas',1,NULL,'bolsa',NULL,10.00,15.00,NULL,NULL,1),(3,'Harina Gastaldi 0000',1,4,'bolsa',NULL,80.00,7.00,NULL,NULL,1),(4,'Harina Campodonico Pizza',1,3,'bolsa','Bolsa x 25kg',0.00,7.00,NULL,'Consumo ~1 bolsa/día',1),(5,'Harina Campodonico Raíces',1,3,'bolsa','Bolsa x 25kg',105.00,1.00,NULL,'Solo uso de Juan, 1 bolsa/semana aprox',1),(6,'Harina Campodonico Pan dulce',1,3,'bolsa','Bolsa x 25kg',90.00,1.00,NULL,NULL,1),(7,'Harina de Centeno',1,7,'bolsa',NULL,80.00,2.00,NULL,'Mantener 2 bolsas/día en depósito',1),(8,'Harina de Trigo Sarraceno',1,10,'kg','A granel',0.00,5.00,NULL,'Consumo ~5kg/semana según requerimiento',1),(9,'Semolín Cañuelas',1,4,'bolsa','Bolsa x 25kg',0.00,1.00,NULL,NULL,1),(10,'Aceite. Bidón 5Lt',2,1,'bidón','Caja x 4 bidones',0.00,12.00,NULL,'Mantener 12-16 bidones/día',1),(11,'Aceite de Oliva',2,7,'unidades','Botella x 1Lt',0.00,3.00,NULL,'Mantener 3 botellas/día en depósito',1),(12,'Aceitunas',2,1,'bidón','Bidón x 5kg',0.00,1.00,NULL,'Pedir con stock de 1 bidón',1),(13,'Leche entera Ilolay',2,1,'fardo','Fardo x 12 unidades',0.00,20.00,NULL,'Mantener ~20 fardos/semana',1),(14,'Leche descremada Ilolay',2,1,'fardo','Fardo x 12 unidades',0.00,5.00,NULL,'Mantener ~5 fardos/semana',1),(15,'Manteca pilón 5kg',2,1,'pieza','Pilón x 5kg',0.00,8.00,NULL,'Consultar a Matías. Consumo 8-12 pilones/día',1),(16,'Jamón cocido Piamontesa',2,1,'pieza','1 pieza',0.00,1.00,NULL,'Consultar Juan',1),(17,'Jamón crudo Don Jorge',2,1,'kg','x 1kg',0.00,1.00,NULL,NULL,1),(18,'Queso en barra',2,1,'kg',NULL,0.00,2.00,NULL,NULL,1),(19,'Queso rallado',2,1,'kg',NULL,0.00,1.00,NULL,NULL,1),(20,'Sal gruesa',2,4,'bolsa','Bolsa x 25kg',0.00,2.00,NULL,NULL,1),(21,'Grasa vacuna',2,4,'kg',NULL,0.00,5.00,NULL,NULL,1),(22,'Latas de choclo en grano',2,3,'lata','x 800gr',0.00,4.00,NULL,'Mantener ~4 latas/semana',1),(23,'Latas de choclo cremoso',2,3,'lata','x 300gr',0.00,8.00,NULL,'Mantener ~8 latas/semana',1),(24,'Huevos',2,18,'unidades',NULL,0.00,60.00,NULL,'Consultar con Ramón',1),(25,'Hielo',2,19,'unidades',NULL,0.00,1.00,NULL,NULL,1),(26,'Agua Cimes',2,17,'unidades',NULL,0.00,1.00,NULL,NULL,1),(27,'Dulce de leche Cerro Tucumano',3,1,'unidades','x 10kg',20.00,2.00,NULL,'Mantener 2-3 unidades/día',1),(28,'Dulce de leche Latata',3,1,'unidades','Lata',0.00,2.00,NULL,'Mantener 2-3 unidades/día',1),(29,'Dulce de leche Vacalin',3,2,'balde','x 4-5Lt',0.00,4.00,NULL,'Mantener 4-5 baldes/semana',1),(30,'Dulce de Membrillo Riojanita',3,3,'kg','x 5kg',0.00,15.00,NULL,'Mantener 15-20kg/semana',1),(31,'Crema de leche Tonadita/Ramolac',3,2,'balde','x 4-5Lt',0.00,7.00,NULL,'Consumo ~1 balde/día',1),(32,'Crema de leche Milkaut',3,2,'balde','x 4-5Lt',0.00,4.00,NULL,'Solo pastelería, ~4 baldes/semana',1),(33,'Nutella',3,1,'caja','Caja x 2 baldes 3kg',0.00,2.00,NULL,'Mantener 2 cajas/semana',1),(34,'Queso crema Cremato/Patagonia',3,2,'unidades','Pouch/Sachet',0.00,3.00,NULL,'3-4 sachet/semana',1),(35,'Cacao amargo',3,2,'kg',NULL,0.00,4.00,NULL,'Mantener ~4kg/semana',1),(36,'Chips choco semiamargo Alpino',3,2,'kg','Bolsa x 1kg',0.00,4.00,NULL,'Solo Juan para pan dulce, ~4kg/semana',1),(37,'Pins choco blanco Alpino',3,2,'kg','Bolsa x 1kg',0.00,6.00,NULL,'Mantener ~6kg/semana',1),(38,'Chocolate en trozo Alpino',3,2,'caja','Caja',0.00,2.00,NULL,'Consumo ~2 cajas/semana',1),(39,'Chocolate semiamargo p/baño',3,2,'caja','Tableta x 500gr',0.00,2.00,NULL,'Mantener 2-3 cajas/semana',1),(40,'Chocolate Misky p/taza',3,6,'caja','Caja x 10 tabletas',0.00,2.00,NULL,'Pedir 6 cajas con stock mín de 2 en depósito',1),(41,'Azúcar blanca Ledesma',3,3,'bolsa','Bolsa x 10kg (fardo)',0.00,1.00,NULL,'Poco consumo. Solo Yerba Buena',1),(42,'Azúcar blanca',3,2,'bolsa','Bolsa x 50kg',0.00,4.00,NULL,'Mantener ~4 bolsas/semana',1),(43,'Azúcar impalpable Keuken',3,2,'bolsa','Bolsa x 5kg',0.00,5.00,NULL,'Mantener ~5 bolsas/semana',1),(44,'Azúcar negra',3,2,'kg',NULL,0.00,15.00,NULL,'Mantener ~15kg/semana',1),(45,'Azúcar rubia',3,2,'kg',NULL,0.00,10.00,NULL,'Mantener ~10kg/semana',1),(46,'Edulcorante',3,1,'caja',NULL,0.00,3.00,NULL,'Mantener ~3 cajas/día',1),(47,'Esencia de vainilla',3,2,'bidón','Bidón grande',0.00,3.00,NULL,'Consumo ~3 bidones/semana',1),(48,'Fécula de maíz (Maizena)',3,2,'bolsa','Bolsa x 20-25kg',2.00,2.00,NULL,'Consumo ~2 bolsas/semana',1),(49,'Fécula de mandioca',3,9,'bolsa',NULL,0.00,1.00,NULL,'Mantener 1 bolsa/día en depósito',1),(50,'Pasta de maní Boris',3,2,'balde','Pote x 4kg',0.00,2.00,NULL,'Mantener 2 baldes/semana',1),(51,'Polvo para hornear',3,2,'bolsa','Bolsa x 500gr',0.00,6.00,NULL,'Mantener 3-4kg/semana = 6-8 bolsas',1),(52,'Durazno en lata',3,1,'lata','x fardo',0.00,1.00,NULL,'Mantener ~1 fardo/semana',1),(53,'Nueces',4,8,'kg','Bolsa x 10kg',0.00,10.00,NULL,'Mantener ~10kg/semana según producción',1),(54,'Pistachos pelados',4,8,'kg','Bolsa x 1kg',0.00,3.00,NULL,'Mantener ~3kg/semana',1),(55,'Mix de semillas',4,7,'bolsa','Bolsa x 25kg',0.00,2.00,NULL,'Mantener 2 bolsas/día en depósito',1),(56,'Semillas de sésamo negro',4,7,'kg',NULL,0.00,1.00,NULL,'Mantener 1kg/día en depósito',1),(57,'Semillas de sésamo integral',4,7,'kg',NULL,0.00,1.00,NULL,'Mantener 1kg/día en depósito',1),(58,'Semillas de lino',4,7,'kg',NULL,0.00,1.00,NULL,NULL,1),(59,'Semillas de amapola',4,9,'kg',NULL,0.00,0.50,NULL,'Consumo ~0.5kg cada 2 semanas',1),(60,'Semillas de zapallo',4,9,'kg',NULL,0.00,2.00,NULL,'Consumo ~2kg/semana',1),(61,'Pasas de uva sin semillas',4,9,'caja','Caja x 10kg',0.00,1.00,NULL,'Consumo ~1 caja/semana según producción',1),(62,'Romero a granel',4,7,'kg',NULL,0.00,0.50,NULL,'Mantener ~500gr/semana para focaccia',1),(63,'Orégano a granel',4,7,'kg',NULL,0.00,0.50,NULL,NULL,1),(64,'Canela molida',4,7,'kg','Bolsa x 1kg',0.00,3.00,NULL,'Consumo ~3kg/semana',1),(65,'Bandeja plástica n°102',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(66,'Bandeja plástica n°103',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(67,'Bandeja plástica n°105 rectangular',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(68,'Bandeja cartón n°2 (chica)',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(69,'Bandeja cartón n°4 (mediana)',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(70,'Bandeja cartón n°6 (grande)',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(71,'Bobina papel kraft 60cm',5,11,'unidades',NULL,0.00,1.00,NULL,'Pedir si no hay bobina encerada con logo',1),(72,'Bolsas papel kraft baguettes n°100',5,11,'unidades','x bulto',0.00,1.00,NULL,NULL,1),(73,'Bolsas polipropileno 20x30',5,11,'unidades',NULL,0.00,100.00,NULL,NULL,1),(74,'Bolsas polipropileno 25x45',5,11,'unidades',NULL,0.00,100.00,NULL,NULL,1),(75,'Bolsa polipropileno 35x45',5,11,'unidades',NULL,0.00,100.00,NULL,NULL,1),(76,'Bolsa camiseta blanca 45x60',5,11,'unidades',NULL,0.00,100.00,NULL,NULL,1),(77,'Bolsa camiseta blanca 60x80',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(78,'Bolsa de arranque 35x45',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(79,'Bolsa de arranque 60x90',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(80,'Bolsa papel kraft n°6',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(81,'Caja n°2328 (cookies)',5,11,'unidades',NULL,0.00,20.00,NULL,NULL,1),(82,'Caja n°40x30x30',5,11,'unidades',NULL,0.00,20.00,NULL,NULL,1),(83,'Caja n°50x40x30 (focaccia)',5,11,'unidades',NULL,0.00,20.00,NULL,NULL,1),(84,'Bandeja telgopor para pizzas',5,11,'unidades',NULL,0.00,30.00,NULL,NULL,1),(85,'Bandeja aluminio tarta p15',5,11,'unidades',NULL,0.00,20.00,NULL,NULL,1),(86,'Folex',5,11,'unidades',NULL,0.00,5.00,NULL,NULL,1),(87,'Precintos',5,11,'unidades',NULL,0.00,50.00,NULL,NULL,1),(88,'Guantes nitrilo negros talle L',5,11,'caja','x caja',0.00,1.00,NULL,NULL,1),(89,'Rollo de film',5,11,'unidades',NULL,0.00,2.00,NULL,NULL,1),(90,'Rollo papel manteca',5,11,'unidades',NULL,0.00,2.00,NULL,NULL,1),(91,'Removedores de madera',5,11,'unidades',NULL,0.00,20.00,NULL,NULL,1),(92,'Pote cuadrado pet 480cc',5,11,'unidades',NULL,0.00,20.00,NULL,NULL,1),(93,'Alcohol',6,12,'bidón','x bidón',0.00,1.00,NULL,'Consultar a Clara o Rosita',1),(94,'Bobina papel manos',6,12,'unidades',NULL,0.00,2.00,NULL,NULL,1),(95,'Bolsas consorcio negras 80x110',6,12,'unidades',NULL,0.00,10.00,NULL,NULL,1),(96,'Bolsas consorcio negras 60x80',6,12,'unidades',NULL,0.00,10.00,NULL,NULL,1),(97,'Desengrasante amoniacal',6,12,'bidón','x 5Lt',0.00,1.00,NULL,NULL,1),(98,'Desodorante para piso',6,12,'bidón','x 5Lt',0.00,1.00,NULL,NULL,1),(99,'Detergente',6,12,'bidón','x 5Lt',0.00,1.00,NULL,NULL,1),(100,'Jabón para manos',6,12,'bidón',NULL,0.00,1.00,NULL,NULL,1),(101,'Lavandina',6,12,'bidón','x 5Lt',0.00,1.00,NULL,NULL,1),(102,'Papel higiénico',6,12,'unidades','Bulto x 300m',0.00,1.00,NULL,NULL,1),(103,'Toallas intercaladas papel',6,12,'caja',NULL,0.00,1.00,NULL,NULL,1),(104,'Virulana',6,12,'unidades',NULL,0.00,2.00,NULL,NULL,1),(105,'Levadura',2,5,'kg',NULL,0.00,5.00,NULL,'Proveedor principal: Galia. Alternativa: San Gabriel',1);
/*!40000 ALTER TABLE `productos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proveedores`
--

DROP TABLE IF EXISTS `proveedores`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proveedores` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `rubro` varchar(100) DEFAULT NULL,
  `telefono` varchar(50) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `dias_entrega` varchar(100) DEFAULT NULL,
  `horario` varchar(100) DEFAULT NULL,
  `notas` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proveedores`
--

LOCK TABLES `proveedores` WRITE;
/*!40000 ALTER TABLE `proveedores` DISABLE KEYS */;
INSERT INTO `proveedores` VALUES (1,'San Nicolás','Almacén / lácteos / fiambres',NULL,NULL,NULL,NULL,NULL,1),(2,'San Gabriel','Pastelería / azúcares / cremas',NULL,NULL,NULL,NULL,'Levadura también disponible aquí',1),(3,'Almasa','Harinas especiales / conservas',NULL,NULL,NULL,NULL,NULL,1),(4,'Harituc','Harinas / sal / grasa',NULL,NULL,NULL,NULL,NULL,1),(5,'Galia','Levadura',NULL,NULL,NULL,NULL,'Alternativa a San Gabriel',1),(6,'Distri Roca','Chocolates especiales',NULL,NULL,NULL,NULL,NULL,1),(7,'Isidro','Especias / semillas / aceites',NULL,NULL,NULL,NULL,NULL,1),(8,'Pablo González','Frutos secos',NULL,NULL,NULL,NULL,NULL,1),(9,'Altieri','Semillas / pasas / fécula',NULL,NULL,NULL,NULL,NULL,1),(10,'Tolva','Harinas especiales',NULL,NULL,NULL,NULL,NULL,1),(11,'Packing Envases','Insumos / packaging',NULL,NULL,NULL,NULL,NULL,1),(12,'Pulpo Azul','Limpieza',NULL,NULL,NULL,NULL,'Pedir Lun-Sáb hasta las 9:30hs para entrega el mismo día',1),(13,'De Todo un Poco','Repostería',NULL,NULL,NULL,NULL,NULL,1),(14,'Kokomora','Verduras y frutas',NULL,NULL,NULL,NULL,NULL,1),(15,'Lupita','Frutos congelados',NULL,NULL,NULL,NULL,'Consultar a Denis',1),(16,'Boa Terra','Verduras y frutas',NULL,NULL,NULL,NULL,NULL,1),(17,'Cimes','Agua',NULL,NULL,NULL,NULL,NULL,1),(18,'Ramón','Huevos',NULL,NULL,NULL,NULL,NULL,1),(19,'Buby','Hielo',NULL,NULL,NULL,NULL,NULL,1),(20,'Mariano Salaz Araoz','Rollo fiscal',NULL,NULL,NULL,NULL,NULL,1);
/*!40000 ALTER TABLE `proveedores` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `usuario` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `rol` enum('administrador','operario') NOT NULL,
  `turno` enum('mañana','tarde','noche','completo') DEFAULT 'completo',
  `activo` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `usuario` (`usuario`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Germán Encargado','german.admin','c93ccd78b2076528346216b3b2f701e6','administrador','completo',1),(2,'Admin 2','admin2','c93ccd78b2076528346216b3b2f701e6','administrador','completo',1),(3,'Jaz','jaz.operario','2ab591973042292826f290f01be37ef1','operario','mañana',1),(4,'Majo','majo.operario','2ab591973042292826f290f01be37ef1','operario','tarde',1);
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-02 20:50:09
