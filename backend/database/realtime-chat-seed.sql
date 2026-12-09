USE realtime_db;

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    room_id BIGINT UNSIGNED NOT NULL,
    sender_id BIGINT UNSIGNED NOT NULL,
    sender_name VARCHAR(50) NOT NULL,
    content VARCHAR(500) NOT NULL,
    sent_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    INDEX idx_chat_room_sent_at (room_id, sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO chat_messages (id, room_id, sender_id, sender_name, content, sent_at) VALUES
(1, 1, 2, 'Minh An', 'Chao moi nguoi, bat dau pomodoro nhe!', '2026-12-09 06:31:00.000'),
(2, 1, 3, 'Thanh Binh', 'OK, 25 phut tap trung nhe', '2026-12-09 06:46:00.000'),
(3, 1, 2, 'Minh An', 'Het gio nghi roi, nghi 5 phut thoi', '2026-12-09 07:12:00.000'),
(4, 2, 4, 'Linh Chi', 'Co ai on mon Co so du lieu khong?', '2026-12-09 19:06:00.000'),
(5, 3, 1, 'Admin', 'Phong rieng da san sang', '2026-12-09 20:11:00.000');
