-- Canonical database schema for Virtual Study Space.
-- Seeds only the original audio assets bundled with the frontend, not fabricated user records.

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS ltw3_nhom10 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS realtime_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE ltw3_nhom10;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    email VARCHAR(190) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profiles (
    user_id BIGINT NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    avatar_url VARCHAR(500),
    bio VARCHAR(500),
    PRIMARY KEY (user_id),
    CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS refresh_tokens (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME(6) NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_refresh_tokens_hash (token_hash),
    KEY idx_refresh_tokens_user (user_id),
    CONSTRAINT fk_refresh_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_spaces (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description VARCHAR(500),
    image_url VARCHAR(500),
    video_url VARCHAR(500),
    PRIMARY KEY (id),
    KEY idx_study_spaces_category_name (category, name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Built-in scene catalog: shared app content, with no per-user demo records.
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Café ngày mưa', 'RAIN', 'Góc café ấm nhìn ra phố mưa.', 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Café ngày mưa');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Thư viện gỗ sáng', 'LIBRARY', 'Phòng đọc rộng với ánh sáng tự nhiên.', 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Thư viện gỗ sáng');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Phòng đọc cổ điển', 'LIBRARY', 'Không gian đọc sách yên tĩnh và ấm áp.', 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Phòng đọc cổ điển');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Cabin giữa rừng', 'CABIN', 'Căn cabin nhỏ giữa rừng xanh.', 'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Cabin giữa rừng');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Rừng thông buổi sớm', 'THIEN_NHIEN', 'Ánh nắng sớm len qua những hàng cây.', 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Rừng thông buổi sớm');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Thác nước xanh', 'WATERFALL', 'Thác nước giữa thung lũng nhiều cây.', 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Thác nước xanh');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Bãi biển yên bình', 'BEACH', 'Bờ biển thoáng đãng dưới nắng dịu.', 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Bãi biển yên bình');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Mặt biển xanh', 'BEACH', 'Sóng biển xanh nhìn từ bờ cát.', 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Mặt biển xanh');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Dãy núi tuyết', 'MOUNTAIN', 'Khung cảnh núi cao và mây trắng.', 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Dãy núi tuyết');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Hồ trên núi', 'MOUNTAIN', 'Mặt hồ phẳng lặng giữa núi rừng.', 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Hồ trên núi');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Bình minh bên hồ', 'SUNSET', 'Sắc trời dịu nhẹ lúc mặt trời lên.', 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Bình minh bên hồ');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Thành phố về đêm', 'CITY', 'Ánh đèn thành phố lúc trời tối.', 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Thành phố về đêm');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Phố Tokyo', 'CITY', 'Phố thị rực sáng khi đêm xuống.', 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Phố Tokyo');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Bàn học cạnh cửa sổ', 'STUDY', 'Bàn làm việc sáng sủa, gọn gàng.', 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Bàn học cạnh cửa sổ');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Góc vườn xanh', 'GARDEN', 'Nhiều cây xanh trong một góc nhỏ yên tĩnh.', 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Góc vườn xanh');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Bầu trời đầy sao', 'NIGHT', 'Bầu trời đêm và dãy núi xa.', 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Bầu trời đầy sao');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Sa mạc bình minh', 'DESERT', 'Đồi cát trong ánh sáng ban mai.', 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Sa mạc bình minh');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Vườn Nhật tĩnh lặng', 'GARDEN', 'Khu vườn xanh với lối đi thanh bình.', 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Vườn Nhật tĩnh lặng');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Phòng khách ấm áp', 'HOME', 'Phòng khách nhẹ nhàng để học và đọc.', 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Phòng khách ấm áp');
INSERT INTO study_spaces (name, category, description, image_url)
SELECT 'Ngôi nhà ven hồ', 'HOME', 'Ngôi nhà yên bình bên mặt nước.', 'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?auto=format&fit=crop&w=1800&q=88'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Ngôi nhà ven hồ');

CREATE TABLE IF NOT EXISTS favorite_spaces (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    space_id BIGINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_favorite_user_space (user_id, space_id),
    CONSTRAINT fk_favorite_spaces_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_favorite_spaces_space FOREIGN KEY (space_id) REFERENCES study_spaces(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_rooms (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(16) NOT NULL,
    space_id BIGINT,
    owner_id BIGINT NOT NULL,
    max_members INT NOT NULL,
    member_count INT NOT NULL DEFAULT 1,
    invite_code VARCHAR(12) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_study_rooms_invite_code (invite_code),
    KEY idx_study_rooms_type (type),
    CONSTRAINT fk_study_rooms_space FOREIGN KEY (space_id) REFERENCES study_spaces(id),
    CONSTRAINT fk_study_rooms_owner FOREIGN KEY (owner_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS room_members (
    id BIGINT NOT NULL AUTO_INCREMENT,
    room_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_room_members_room_user (room_id, user_id),
    KEY idx_room_members_user (user_id),
    CONSTRAINT fk_room_members_room FOREIGN KEY (room_id) REFERENCES study_rooms(id) ON DELETE CASCADE,
    CONSTRAINT fk_room_members_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    due_date DATETIME(6),
    status VARCHAR(10) NOT NULL DEFAULT 'TODO',
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_tasks_user_created (user_id, created_at),
    CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notes (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_notes_user_updated (user_id, updated_at),
    CONSTRAINT fk_notes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pomodoro_settings (
    user_id BIGINT NOT NULL,
    focus_minutes INT NOT NULL DEFAULT 25,
    break_minutes INT NOT NULL DEFAULT 5,
    PRIMARY KEY (user_id),
    CONSTRAINT fk_pomodoro_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pomodoro_sessions (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    room_id BIGINT,
    focus_minutes INT NOT NULL,
    break_minutes INT NOT NULL,
    started_at DATETIME(6) NOT NULL,
    ended_at DATETIME(6),
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    KEY idx_pomodoro_user_started (user_id, started_at),
    CONSTRAINT fk_pomodoro_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_pomodoro_sessions_room FOREIGN KEY (room_id) REFERENCES study_rooms(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS study_stats (
    user_id BIGINT NOT NULL,
    stat_date DATE NOT NULL,
    total_focus_minutes INT NOT NULL DEFAULT 0,
    completed_sessions INT NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, stat_date),
    CONSTRAINT fk_study_stats_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS music_tracks (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    audio_url VARCHAR(500) NOT NULL,
    category VARCHAR(40) NOT NULL,
    description VARCHAR(500),
    duration_seconds INT NOT NULL,
    file_size_bytes BIGINT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    PRIMARY KEY (id),
    UNIQUE KEY uk_music_tracks_audio_url (audio_url)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Original audio assets shipped with the frontend. Every row points to a real playable file.
INSERT INTO music_tracks (title, audio_url, category, description, duration_seconds, file_size_bytes, is_active) VALUES
('Quiet Study Loop', '/audio/quiet-study.wav', 'LOFI', 'Loop nhạc lofi không lời, giai điệu êm để học tập.', 24, 1058444, TRUE),
('Soft Piano Focus', '/audio/soft-piano.wav', 'PIANO', 'Loop piano không lời, tạo riêng cho Study Space.', 24, 1058444, TRUE),
('Lo-Fi Evening', '/audio/lofi-evening.wav', 'LOFI', 'Bản lofi không lời với nhịp chậm và hợp âm ấm.', 24, 1058444, TRUE),
('Lo-Fi Café', '/audio/lofi-cafe.wav', 'LOFI', 'Giai điệu lofi không lời, phù hợp nghe nền khi học.', 24, 1058444, TRUE),
('Rain on Window', '/audio/rain-window.wav', 'AMBIANCE', 'Âm thanh mưa nhẹ tổng hợp, phát lặp.', 24, 1058444, TRUE),
('Keyboard Typing', '/audio/keyboard-typing.wav', 'AMBIANCE', 'Âm thanh gõ phím tổng hợp, phát lặp.', 24, 1058444, TRUE),
('Gentle Wind', '/audio/gentle-wind.wav', 'AMBIANCE', 'Âm thanh gió nhẹ tổng hợp, phát lặp.', 24, 1058444, TRUE),
('Morning Birds', '/audio/morning-birds.wav', 'AMBIANCE', 'Tiếng chim hót tổng hợp, phát lặp.', 24, 1058444, TRUE)
ON DUPLICATE KEY UPDATE
    title = VALUES(title),
    category = VALUES(category),
    description = VALUES(description),
    duration_seconds = VALUES(duration_seconds),
    file_size_bytes = VALUES(file_size_bytes),
    is_active = VALUES(is_active);

USE realtime_db;

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT NOT NULL AUTO_INCREMENT,
    room_id BIGINT NOT NULL,
    sender_id BIGINT NOT NULL,
    sender_name VARCHAR(50) NOT NULL,
    content VARCHAR(500) NOT NULL,
    sent_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_chat_room_sent_at (room_id, sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
