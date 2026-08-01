-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1:3306
-- Generation Time: Aug 01, 2026 at 09:22 AM
-- Server version: 8.4.7
-- PHP Version: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `foodiehub`
--

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` int UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `created_at`) VALUES
(1, 'Burgers', 'burgers', '2026-07-27 14:39:43'),
(2, 'Pizza', 'pizza', '2026-07-27 14:39:43'),
(3, 'Rice', 'rice', '2026-07-27 14:39:43'),
(4, 'Pasta', 'pasta', '2026-07-27 14:39:43'),
(5, 'Drinks', 'drinks', '2026-07-27 14:39:43'),
(6, 'Desserts', 'desserts', '2026-07-27 14:39:43'),
(7, 'Kottu', 'kottu', '2026-07-27 16:44:12');

-- --------------------------------------------------------

--
-- Table structure for table `contact_messages`
--

DROP TABLE IF EXISTS `contact_messages`;
CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `subject` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('new','read','replied') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'new',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_contact_status` (`status`),
  KEY `idx_contact_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `contact_messages`
--

INSERT INTO `contact_messages` (`id`, `name`, `email`, `phone`, `subject`, `message`, `status`, `created_at`, `updated_at`) VALUES
(2, 'isuru', 'isuru@gmail.com', NULL, 'this foods are kinda shit', 'lol foods what are these', 'read', '2026-07-31 15:24:06', '2026-07-31 15:24:39'),
(3, 'Gamage KI', 'gamageki165@gmail.com', NULL, 'this foods are kinda shit', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'read', '2026-07-31 15:29:09', '2026-07-31 16:50:33');

-- --------------------------------------------------------

--
-- Table structure for table `foods`
--

DROP TABLE IF EXISTS `foods`;
CREATE TABLE IF NOT EXISTS `foods` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `category_id` int UNSIGNED NOT NULL,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `prep_time` int UNSIGNED DEFAULT NULL,
  `price` decimal(10,2) UNSIGNED NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_available` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_foods_category_id` (`category_id`),
  KEY `idx_foods_available` (`is_available`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `foods`
--

INSERT INTO `foods` (`id`, `category_id`, `name`, `description`, `prep_time`, `price`, `image_url`, `is_available`, `created_at`, `updated_at`) VALUES
(15, 3, 'Home-style Chicken Rice', 'Tender chicken, fragrant rice, fresh vegetables, and our house sauce.', 25, 1450.00, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85', 1, '2026-07-27 16:45:09', '2026-07-27 16:45:09'),
(16, 4, 'Spicy Seafood Pasta', 'Creamy pasta with prawns, herbs, chilli, and Sri Lankan spices.', 30, 1950.00, 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85', 1, '2026-07-27 16:45:09', '2026-07-27 16:45:09'),
(17, 1, 'Garden Fresh Burger', 'A juicy burger layered with vegetables, cheese, and house sauce.', 20, 1250.00, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85', 1, '2026-07-27 16:45:09', '2026-07-27 16:45:09'),
(18, 7, 'Chicken Kottu', 'Chopped roti mixed with chicken, vegetables, egg, and spices.', 20, 1350.00, 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=85', 1, '2026-07-27 16:45:09', '2026-07-27 16:45:09'),
(19, 3, 'Vegetable Fried Rice', 'Wok-fried rice with fresh vegetables, egg, and soy sauce.', 18, 950.00, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=85', 1, '2026-07-27 16:45:09', '2026-07-27 16:45:09'),
(20, 4, 'Creamy Chicken Pasta', 'Creamy pasta served with grilled chicken and fresh herbs.', 25, 1650.00, 'https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=900&q=85', 1, '2026-07-27 16:45:09', '2026-07-27 16:45:09');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

DROP TABLE IF EXISTS `orders`;
CREATE TABLE IF NOT EXISTS `orders` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `customer_name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_phone` varchar(25) COLLATE utf8mb4_unicode_ci NOT NULL,
  `delivery_address` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payment_method` enum('cash_on_delivery','card') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cash_on_delivery',
  `payment_status` enum('pending','paid','failed','refunded') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `order_status` enum('pending','confirmed','preparing','out_for_delivery','delivered','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `subtotal` decimal(10,2) UNSIGNED NOT NULL,
  `delivery_fee` decimal(10,2) UNSIGNED NOT NULL DEFAULT '0.00',
  `total_amount` decimal(10,2) UNSIGNED NOT NULL,
  `notes` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `order_number` (`order_number`),
  KEY `idx_orders_user_id` (`user_id`),
  KEY `idx_orders_status` (`order_status`),
  KEY `idx_orders_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`id`, `order_number`, `user_id`, `customer_name`, `customer_email`, `customer_phone`, `delivery_address`, `payment_method`, `payment_status`, `order_status`, `subtotal`, `delivery_fee`, `total_amount`, `notes`, `created_at`, `updated_at`) VALUES
(1, 'FH-20260730100600-9903', 3, 'testuser2', 'test2@gmail.com', '0783122250', 'panawenna south, kahawaththa', 'cash_on_delivery', 'pending', 'delivered', 4650.00, 0.00, 4650.00, NULL, '2026-07-30 10:06:00', '2026-07-30 19:50:33'),
(2, 'FH-20260730101423-2247', 3, 'testuser2', 'test2@gmail.com', '0783122250', 'panawenna south, kahawaththa', 'cash_on_delivery', 'pending', 'preparing', 950.00, 350.00, 1300.00, NULL, '2026-07-30 10:14:23', '2026-07-30 19:50:20'),
(3, 'FH-20260730155603-8218', 2, 'testuser', 'test1@gmail.com', '1230987890', 'panawenna south, kahawaththa', 'cash_on_delivery', 'pending', 'pending', 1650.00, 350.00, 2000.00, NULL, '2026-07-30 15:56:03', '2026-07-30 20:14:00'),
(4, 'FH-20260731112622-9146', 5, 'isuru', 'isuru@gmail.com', '0716047760', 'panawenna south, kahawaththa', 'cash_on_delivery', 'pending', 'cancelled', 1650.00, 350.00, 2000.00, NULL, '2026-07-31 11:26:22', '2026-07-31 16:49:14');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

DROP TABLE IF EXISTS `order_items`;
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` bigint UNSIGNED NOT NULL,
  `food_id` bigint UNSIGNED DEFAULT NULL,
  `food_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `unit_price` decimal(10,2) UNSIGNED NOT NULL,
  `quantity` int UNSIGNED NOT NULL,
  `line_total` decimal(10,2) UNSIGNED NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order_id` (`order_id`),
  KEY `idx_order_items_food_id` (`food_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`id`, `order_id`, `food_id`, `food_name`, `unit_price`, `quantity`, `line_total`, `created_at`) VALUES
(1, 1, 18, 'Chicken Kottu', 1350.00, 1, 1350.00, '2026-07-30 10:06:00'),
(2, 1, 20, 'Creamy Chicken Pasta', 1650.00, 2, 3300.00, '2026-07-30 10:06:00'),
(3, 2, 19, 'Vegetable Fried Rice', 950.00, 1, 950.00, '2026-07-30 10:14:23'),
(4, 3, 20, 'Creamy Chicken Pasta', 1650.00, 1, 1650.00, '2026-07-30 15:56:03'),
(5, 4, 20, 'Creamy Chicken Pasta', 1650.00, 1, 1650.00, '2026-07-31 11:26:22');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(190) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(25) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('customer','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'customer',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `password_hash`, `role`, `is_active`, `created_at`, `updated_at`) VALUES
(2, 'testuser', 'test1@gmail.com', '1230987890', '$2y$10$ttAF8VZZa2GYReiq6auBd.Ruw6sirH1bG4Qa0DD/8epoRT7isXOrG', 'customer', 0, '2026-07-30 08:26:31', '2026-07-31 10:25:05'),
(3, 'admin', 'admin@gmail.com', '0783122250', '$2y$10$oW.3IUKjl6h0KUkgkMXvuudabCE4jWOFbX3OgZkC3aNdCsm7tFt2u', 'admin', 1, '2026-07-30 08:51:00', '2026-07-30 17:08:59'),
(5, 'isuru', 'isuru@gmail.com', '0716047760', '$2y$10$jRhjSFr/ZqEOuCd7ytTUOOqzl524rE4MI4omH.9vXeh64SK0G9XpW', 'customer', 1, '2026-07-31 11:25:22', '2026-07-31 11:25:22');

--
-- Constraints for dumped tables
--

--
-- Constraints for table `foods`
--
ALTER TABLE `foods`
  ADD CONSTRAINT `fk_foods_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `fk_order_items_food` FOREIGN KEY (`food_id`) REFERENCES `foods` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
