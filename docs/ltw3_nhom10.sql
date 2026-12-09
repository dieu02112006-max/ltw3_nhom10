-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 09, 2026 at 01:54 AM
-- Server version: 8.4.3
-- PHP Version: 8.3.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `ltw3_nhom10`
--

-- --------------------------------------------------------

--
-- Table structure for table `chat_messages`
--

CREATE TABLE `chat_messages` (
  `id` bigint UNSIGNED NOT NULL,
  `room_id` bigint UNSIGNED NOT NULL COMMENT 'rooms.id (tham chieu, khong FK)',
  `sender_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `sender_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'ban chup ten luc gui',
  `content` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `sent_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chat_messages`
--

INSERT INTO `chat_messages` (`id`, `room_id`, `sender_id`, `sender_name`, `content`, `sent_at`) VALUES
(1, 1, 2, 'Minh An', 'Chao moi nguoi, bat dau pomodoro nhe!', '2026-12-09 06:31:00.000'),
(2, 1, 3, 'Thanh Binh', 'OK, 25 phut tap trung nhe', '2026-12-09 06:46:00.000'),
(3, 1, 2, 'Minh An', 'Het gio nghi roi, nghi 5 phut thoi', '2026-12-09 07:12:00.000'),
(4, 2, 4, 'Linh Chi', 'Co ai on mon Co so du lieu khong?', '2026-12-09 19:06:00.000'),
(5, 3, 1, 'Admin', 'Phong rieng da san sang', '2026-12-09 20:11:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `music`
--

CREATE TABLE `music` (
  `id` bigint UNSIGNED NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `audio_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'lofi, rain, white-noise...',
  `is_active` tinyint(1) NOT NULL DEFAULT '1'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `music`
--

INSERT INTO `music` (`id`, `title`, `audio_url`, `category`, `is_active`) VALUES
(1, 'Lofi Study Beats', '/assets/music/lofi-1.mp3', 'lofi', 1),
(2, 'Soft Rain', '/assets/music/rain.mp3', 'rain', 1),
(3, 'White Noise', '/assets/music/white.mp3', 'white-noise', 1),
(4, 'Cafe Ambience', '/assets/music/cafe.mp3', 'ambient', 1),
(5, 'Piano Focus', '/assets/music/piano.mp3', 'piano', 1),
(6, 'Forest Birds', '/assets/music/forest.mp3', 'nature', 1),
(7, 'Ocean Waves', '/assets/music/ocean.mp3', 'nature', 1),
(8, 'Jazz Night', '/assets/music/jazz.mp3', 'jazz', 1),
(9, 'Brown Noise', '/assets/music/brown.mp3', 'white-noise', 0);

-- --------------------------------------------------------

--
-- Table structure for table `notes`
--

CREATE TABLE `notes` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `notes`
--

INSERT INTO `notes` (`id`, `user_id`, `title`, `content`, `created_at`, `updated_at`) VALUES
(1, 2, 'Ghi chu Spring Boot', 'Controller -> Service -> Repository. Nho dung @Transactional.', '2026-12-05 21:00:00.000', '2026-12-05 21:00:00.000'),
(2, 2, 'Cong thuc can nho', 'Phuong phap Pomodoro: 25 phut hoc, 5 phut nghi.', '2026-12-06 08:00:00.000', '2026-12-06 08:00:00.000'),
(3, 3, 'De cuong on thi', 'Chuong 1-5, tap trung vao chuan hoa va SQL nang cao.', '2026-12-06 19:30:00.000', '2026-12-07 10:00:00.000'),
(4, 4, 'Tu vung IELTS', 'ubiquitous, meticulous, ephemeral, resilient, pragmatic', '2026-12-07 20:30:00.000', '2026-12-07 20:30:00.000'),
(5, 1, 'Viec can lam admin', 'Kiem tra bao cao nguoi dung va don dep phong da dong.', '2026-12-08 08:00:00.000', '2026-12-08 08:00:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `pomodoro_sessions`
--

CREATE TABLE `pomodoro_sessions` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `room_id` bigint UNSIGNED DEFAULT NULL COMMENT 'rooms.id; NULL = hoc ca nhan',
  `focus_minutes` tinyint UNSIGNED NOT NULL,
  `break_minutes` tinyint UNSIGNED NOT NULL,
  `started_at` datetime(3) NOT NULL,
  `ended_at` datetime(3) DEFAULT NULL,
  `completed` tinyint(1) NOT NULL DEFAULT '0' COMMENT '1 = hoan thanh, moi tinh vao thong ke'
) ;

--
-- Dumping data for table `pomodoro_sessions`
--

INSERT INTO `pomodoro_sessions` (`id`, `user_id`, `room_id`, `focus_minutes`, `break_minutes`, `started_at`, `ended_at`, `completed`) VALUES
(1, 2, 1, 25, 5, '2026-12-09 06:35:00.000', '2026-12-09 07:05:00.000', 1),
(2, 3, 1, 50, 10, '2026-12-09 06:50:00.000', '2026-12-09 07:50:00.000', 1),
(3, 4, 2, 30, 5, '2026-12-09 19:10:00.000', '2026-12-09 19:25:00.000', 0),
(4, 2, NULL, 25, 5, '2026-12-08 21:00:00.000', '2026-12-08 21:30:00.000', 1),
(5, 5, 4, 45, 15, '2026-12-09 09:15:00.000', NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `pomodoro_settings`
--

CREATE TABLE `pomodoro_settings` (
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `focus_minutes` tinyint UNSIGNED NOT NULL DEFAULT '25',
  `break_minutes` tinyint UNSIGNED NOT NULL DEFAULT '5'
) ;

--
-- Dumping data for table `pomodoro_settings`
--

INSERT INTO `pomodoro_settings` (`user_id`, `focus_minutes`, `break_minutes`) VALUES
(1, 25, 5),
(2, 25, 5),
(3, 50, 10),
(4, 30, 5),
(5, 45, 15);

-- --------------------------------------------------------

--
-- Table structure for table `profiles`
--

CREATE TABLE `profiles` (
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'PK + FK => quan he 1-1 voi users',
  `display_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `bio` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `profiles`
--

INSERT INTO `profiles` (`user_id`, `display_name`, `avatar_url`, `bio`) VALUES
(1, 'Admin', '/assets/avatars/admin.png', 'Quan tri vien he thong'),
(2, 'Minh An', '/assets/avatars/an.png', 'Sinh vien nam 3, thich hoc ban dem'),
(3, 'Thanh Binh', '/assets/avatars/binh.png', 'Dang on thi cuoi ky'),
(4, 'Linh Chi', NULL, 'Hoc tieng Anh moi ngay'),
(5, 'Quoc Dung', NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `refresh_tokens`
--

CREATE TABLE `refresh_tokens` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL,
  `token_hash` char(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'SHA-256 hex cua refresh token, khong luu token goc',
  `expires_at` datetime(3) NOT NULL,
  `revoked` tinyint(1) NOT NULL DEFAULT '0' COMMENT '1 = da dang xuat',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `refresh_tokens`
--

INSERT INTO `refresh_tokens` (`id`, `user_id`, `token_hash`, `expires_at`, `revoked`, `created_at`) VALUES
(1, 1, '4200786989912b09543436b904ce9618f3eb8ecb02c64f6b6a7b14a9bba5bdb6', '2026-12-15 08:00:00.000', 0, '2026-12-08 08:00:00.000'),
(2, 2, 'adc77a950e14fb0f2460d2a17b4e91905af780eaafb3b121816a9b6a2ec52c42', '2026-12-16 09:15:00.000', 0, '2026-12-09 09:15:00.000'),
(3, 3, 'd88793eaedf8be4ded99444ac84e64afd14bbb21d884dbdb219daa0b4a11fc88', '2026-12-14 10:30:00.000', 1, '2026-12-07 10:30:00.000'),
(4, 4, '0c48c5cd262905a0b58d1e2162f3b9a980d9ec921be5d7a4dd17308c8e101615', '2026-12-17 14:00:00.000', 0, '2026-12-09 14:00:00.000'),
(5, 5, 'c28e159994c23b2e45d244f3cad3fff76abac901e263ca2298c4572bba7f6490', '2026-12-12 19:45:00.000', 1, '2026-12-05 19:45:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `rooms`
--

CREATE TABLE `rooms` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `owner_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `is_private` tinyint(1) NOT NULL DEFAULT '0' COMMENT '1 = khong hien o danh sach chung',
  `password_hash` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'NULL = khong dat mat khau phong',
  `max_members` tinyint UNSIGNED NOT NULL DEFAULT '10',
  `scene_id` bigint UNSIGNED DEFAULT NULL,
  `music_id` bigint UNSIGNED DEFAULT NULL,
  `status` enum('ACTIVE','CLOSED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ;

--
-- Dumping data for table `rooms`
--

INSERT INTO `rooms` (`id`, `name`, `description`, `owner_id`, `is_private`, `password_hash`, `max_members`, `scene_id`, `music_id`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Hoc cung nhau buoi sang', 'Phong hoc yen tinh, bat dau luc 6h30', 2, 0, NULL, 10, 1, 1, 'ACTIVE', '2026-12-05 06:30:00.000', '2026-12-05 06:30:00.000'),
(2, 'On thi cuoi ky', 'Cung nhau on thi, giu im lang nhe', 3, 0, NULL, 8, 2, 2, 'ACTIVE', '2026-12-06 19:00:00.000', '2026-12-06 19:00:00.000'),
(3, 'Phong rieng nhom 10', 'Chi danh cho thanh vien nhom', 4, 1, '$2a$10$dXGjKMHiOsJfxBBfVl32t.MMu9lh85X8acysFmni86CsDmY/Uhk.W', 5, 4, 3, 'ACTIVE', '2026-12-07 20:00:00.000', '2026-12-07 20:00:00.000'),
(4, 'Luyen IELTS', 'Phong luyen nghe va doc IELTS', 4, 0, NULL, 6, 5, 5, 'ACTIVE', '2026-12-08 09:00:00.000', '2026-12-08 09:00:00.000'),
(5, 'Phong cu da dong', 'Phong da ket thuc', 1, 0, NULL, 10, 3, 4, 'CLOSED', '2026-12-01 10:00:00.000', '2026-12-04 22:00:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `room_members`
--

CREATE TABLE `room_members` (
  `room_id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `joined_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `room_members`
--

INSERT INTO `room_members` (`room_id`, `user_id`, `joined_at`) VALUES
(1, 2, '2026-12-09 06:30:00.000'),
(1, 3, '2026-12-09 06:45:00.000'),
(2, 4, '2026-12-09 19:05:00.000'),
(3, 1, '2026-12-09 20:10:00.000'),
(4, 5, '2026-12-09 09:10:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `scenes`
--

CREATE TABLE `scenes` (
  `id` bigint UNSIGNED NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `media_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('IMAGE','VIDEO') COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1' COMMENT '0 = an, khong cho chon nua',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `scenes`
--

INSERT INTO `scenes` (`id`, `name`, `media_url`, `type`, `is_active`, `created_at`) VALUES
(1, 'Quán cà phê', '/assets/scenes/cafe.jpg', 'IMAGE', 1, '2026-12-02 10:48:43.845'),
(2, 'Thư viện', '/assets/scenes/library.jpg', 'IMAGE', 1, '2026-12-02 10:48:43.845'),
(3, 'Ngày mưa', '/assets/scenes/rainy.mp4', 'VIDEO', 1, '2026-12-02 10:48:43.845'),
(4, 'Bàn học đêm', '/assets/scenes/night.jpg', 'IMAGE', 1, '2026-12-02 10:48:43.845'),
(5, 'Bai bien hoang hon', '/assets/scenes/beach.jpg', 'IMAGE', 1, '2026-12-03 09:00:00.000'),
(6, 'Rung thong', '/assets/scenes/forest.mp4', 'VIDEO', 1, '2026-12-03 09:00:00.000'),
(7, 'Phong ngu am cung', '/assets/scenes/bedroom.jpg', 'IMAGE', 1, '2026-12-03 09:00:00.000'),
(8, 'Thanh pho ve dem', '/assets/scenes/city.mp4', 'VIDEO', 1, '2026-12-03 09:00:00.000'),
(9, 'Canh dong lua', '/assets/scenes/field.jpg', 'IMAGE', 0, '2026-12-03 09:00:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `study_stats`
--

CREATE TABLE `study_stats` (
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `stat_date` date NOT NULL,
  `total_focus_minutes` int UNSIGNED NOT NULL DEFAULT '0',
  `completed_sessions` int UNSIGNED NOT NULL DEFAULT '0'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `study_stats`
--

INSERT INTO `study_stats` (`user_id`, `stat_date`, `total_focus_minutes`, `completed_sessions`) VALUES
(2, '2026-12-08', 25, 1),
(2, '2026-12-09', 25, 1),
(3, '2026-12-09', 50, 1),
(4, '2026-12-08', 90, 3),
(5, '2026-12-07', 135, 3);

-- --------------------------------------------------------

--
-- Table structure for table `tasks`
--

CREATE TABLE `tasks` (
  `id` bigint UNSIGNED NOT NULL,
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `due_date` datetime DEFAULT NULL,
  `status` enum('TODO','DONE') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'TODO',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tasks`
--

INSERT INTO `tasks` (`id`, `user_id`, `title`, `description`, `due_date`, `status`, `created_at`, `updated_at`) VALUES
(1, 2, 'Lam bao cao do an', 'Hoan thanh chuong 3 va 4', '2026-12-12 23:59:00', 'TODO', '2026-12-05 09:00:00.000', '2026-12-05 09:00:00.000'),
(2, 2, 'Nop bai tap lap trinh', NULL, '2026-12-10 12:00:00', 'DONE', '2026-12-04 09:00:00.000', '2026-12-08 11:00:00.000'),
(3, 3, 'On chuong 1-3', 'Lam lai bai tap cuoi chuong', '2026-12-11 20:00:00', 'TODO', '2026-12-06 19:00:00.000', '2026-12-06 19:00:00.000'),
(4, 4, 'Hoc 20 tu vung moi', 'Hoc theo flashcard', '2026-12-09 22:00:00', 'DONE', '2026-12-08 07:00:00.000', '2026-12-09 21:00:00.000'),
(5, 5, 'Doc tai lieu mang', 'Doc xong slide tuan 12', NULL, 'TODO', '2026-12-07 15:00:00.000', '2026-12-07 15:00:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` bigint UNSIGNED NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'BCrypt',
  `role` enum('USER','ADMIN') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USER',
  `status` enum('ACTIVE','LOCKED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVE',
  `created_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updated_at` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `email`, `password_hash`, `role`, `status`, `created_at`, `updated_at`) VALUES
(1, 'admin@studyroom.vn', '$2a$10$dXGjKMHiOsJfxBBfVl32t.MMu9lh85X8acysFmni86CsDmY/Uhk.W', 'ADMIN', 'ACTIVE', '2026-12-01 08:00:00.000', '2026-12-01 08:00:00.000'),
(2, 'an.nguyen@gmail.com', '$2a$10$dXGjKMHiOsJfxBBfVl32t.MMu9lh85X8acysFmni86CsDmY/Uhk.W', 'USER', 'ACTIVE', '2026-12-02 09:15:00.000', '2026-12-02 09:15:00.000'),
(3, 'binh.tran@gmail.com', '$2a$10$dXGjKMHiOsJfxBBfVl32t.MMu9lh85X8acysFmni86CsDmY/Uhk.W', 'USER', 'ACTIVE', '2026-12-03 10:30:00.000', '2026-12-03 10:30:00.000'),
(4, 'chi.le@gmail.com', '$2a$10$dXGjKMHiOsJfxBBfVl32t.MMu9lh85X8acysFmni86CsDmY/Uhk.W', 'USER', 'ACTIVE', '2026-12-04 14:00:00.000', '2026-12-04 14:00:00.000'),
(5, 'dung.pham@gmail.com', '$2a$10$dXGjKMHiOsJfxBBfVl32t.MMu9lh85X8acysFmni86CsDmY/Uhk.W', 'USER', 'LOCKED', '2026-12-05 19:45:00.000', '2026-12-06 08:00:00.000');

-- --------------------------------------------------------

--
-- Table structure for table `user_preferences`
--

CREATE TABLE `user_preferences` (
  `user_id` bigint UNSIGNED NOT NULL COMMENT 'users.id (tham chieu, khong FK)',
  `scene_id` bigint UNSIGNED DEFAULT NULL,
  `music_id` bigint UNSIGNED DEFAULT NULL,
  `music_volume` tinyint UNSIGNED NOT NULL DEFAULT '50'
) ;

--
-- Dumping data for table `user_preferences`
--

INSERT INTO `user_preferences` (`user_id`, `scene_id`, `music_id`, `music_volume`) VALUES
(1, 4, 3, 30),
(2, 1, 1, 50),
(3, 2, 2, 70),
(4, 5, 5, 40),
(5, NULL, NULL, 50);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `chat_messages`
--
ALTER TABLE `chat_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_chat_room_time` (`room_id`,`sent_at`,`id`);

--
-- Indexes for table `music`
--
ALTER TABLE `music`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notes`
--
ALTER TABLE `notes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notes_user` (`user_id`,`updated_at`);

--
-- Indexes for table `pomodoro_sessions`
--
ALTER TABLE `pomodoro_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ps_user_time` (`user_id`,`started_at`);

--
-- Indexes for table `pomodoro_settings`
--
ALTER TABLE `pomodoro_settings`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `profiles`
--
ALTER TABLE `profiles`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_refresh_token` (`token_hash`),
  ADD KEY `idx_rt_user` (`user_id`);

--
-- Indexes for table `rooms`
--
ALTER TABLE `rooms`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_rooms_scene` (`scene_id`),
  ADD KEY `fk_rooms_music` (`music_id`),
  ADD KEY `idx_rooms_list` (`status`,`is_private`,`created_at`),
  ADD KEY `idx_rooms_owner` (`owner_id`);
ALTER TABLE `rooms` ADD FULLTEXT KEY `ft_rooms_name` (`name`);

--
-- Indexes for table `room_members`
--
ALTER TABLE `room_members`
  ADD PRIMARY KEY (`room_id`,`user_id`),
  ADD UNIQUE KEY `uq_member_one_room` (`user_id`) COMMENT 'moi user chi o 1 phong',
  ADD KEY `idx_rm_joined` (`room_id`,`joined_at`);

--
-- Indexes for table `scenes`
--
ALTER TABLE `scenes`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `study_stats`
--
ALTER TABLE `study_stats`
  ADD PRIMARY KEY (`user_id`,`stat_date`);

--
-- Indexes for table `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tasks_user` (`user_id`,`status`,`due_date`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`);

--
-- Indexes for table `user_preferences`
--
ALTER TABLE `user_preferences`
  ADD PRIMARY KEY (`user_id`),
  ADD KEY `fk_pref_scene` (`scene_id`),
  ADD KEY `fk_pref_music` (`music_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `chat_messages`
--
ALTER TABLE `chat_messages`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `music`
--
ALTER TABLE `music`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `notes`
--
ALTER TABLE `notes`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `pomodoro_sessions`
--
ALTER TABLE `pomodoro_sessions`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `rooms`
--
ALTER TABLE `rooms`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `scenes`
--
ALTER TABLE `scenes`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `profiles`
--
ALTER TABLE `profiles`
  ADD CONSTRAINT `fk_profiles_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `refresh_tokens`
--
ALTER TABLE `refresh_tokens`
  ADD CONSTRAINT `fk_rt_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `rooms`
--
ALTER TABLE `rooms`
  ADD CONSTRAINT `fk_rooms_music` FOREIGN KEY (`music_id`) REFERENCES `music` (`id`) ON DELETE RESTRICT,
  ADD CONSTRAINT `fk_rooms_scene` FOREIGN KEY (`scene_id`) REFERENCES `scenes` (`id`) ON DELETE RESTRICT;

--
-- Constraints for table `room_members`
--
ALTER TABLE `room_members`
  ADD CONSTRAINT `fk_rm_room` FOREIGN KEY (`room_id`) REFERENCES `rooms` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_preferences`
--
ALTER TABLE `user_preferences`
  ADD CONSTRAINT `fk_pref_music` FOREIGN KEY (`music_id`) REFERENCES `music` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_pref_scene` FOREIGN KEY (`scene_id`) REFERENCES `scenes` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
