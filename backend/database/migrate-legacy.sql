-- Run once against ltw3_nhom10 after importing docs/ltw3_nhom10.sql
-- into a separate database named legacy_import. Back up the target first.
-- This migration requires the target user data tables to be empty.
SET NAMES utf8mb4;
USE ltw3_nhom10;

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id BIGINT NOT NULL PRIMARY KEY,
    space_id BIGINT,
    music_track_id BIGINT,
    music_volume TINYINT UNSIGNED NOT NULL DEFAULT 50,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (space_id) REFERENCES study_spaces(id) ON DELETE SET NULL,
    FOREIGN KEY (music_track_id) REFERENCES music_tracks(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$
CREATE PROCEDURE migrate_vstudy_legacy_once()
BEGIN
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    IF EXISTS (SELECT 1 FROM users) OR EXISTS (SELECT 1 FROM study_rooms)
       OR EXISTS (SELECT 1 FROM room_members) OR EXISTS (SELECT 1 FROM tasks)
       OR EXISTS (SELECT 1 FROM notes) OR EXISTS (SELECT 1 FROM profiles)
       OR EXISTS (SELECT 1 FROM pomodoro_sessions) OR EXISTS (SELECT 1 FROM pomodoro_settings)
       OR EXISTS (SELECT 1 FROM study_stats) OR EXISTS (SELECT 1 FROM chat_messages)
       OR EXISTS (SELECT 1 FROM user_preferences) THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Target user data is not empty; migration stopped';
    END IF;

    INSERT INTO users (id, email, password_hash, role, status, created_at)
    SELECT id, email, password_hash, role, status, created_at FROM legacy_import.users;

    INSERT INTO profiles (user_id, display_name, avatar_url, bio)
    SELECT user_id, display_name, avatar_url, bio FROM legacy_import.profiles;

    INSERT INTO study_spaces (name, category, image_url, video_url)
    SELECT s.name, 'IMPORTED',
           CASE WHEN s.type = 'IMAGE' THEN s.media_url END,
           CASE WHEN s.type = 'VIDEO' THEN s.media_url END
    FROM legacy_import.scenes s
    LEFT JOIN study_spaces t ON (s.type = 'IMAGE' AND t.image_url = s.media_url)
                             OR (s.type = 'VIDEO' AND t.video_url = s.media_url)
    WHERE t.id IS NULL;

    CREATE TEMPORARY TABLE legacy_scene_map AS
    SELECT s.id AS old_id, MIN(t.id) AS new_id
    FROM legacy_import.scenes s JOIN study_spaces t
      ON (s.type = 'IMAGE' AND t.image_url = s.media_url)
      OR (s.type = 'VIDEO' AND t.video_url = s.media_url)
    GROUP BY s.id;

    INSERT INTO music_tracks (title, audio_url, category, duration_seconds, file_size_bytes, is_active)
    SELECT m.title, m.audio_url, COALESCE(m.category, 'OTHER'), 0, 0, m.is_active
    FROM legacy_import.music m LEFT JOIN music_tracks t ON t.audio_url = m.audio_url
    WHERE t.id IS NULL;

    CREATE TEMPORARY TABLE legacy_music_map AS
    SELECT m.id AS old_id, t.id AS new_id
    FROM legacy_import.music m JOIN music_tracks t ON t.audio_url = m.audio_url;

    -- Private rooms stay inactive because the current room model has no password field.
    INSERT INTO study_rooms (id, name, type, space_id, owner_id, max_members, member_count, invite_code, active)
    SELECT r.id, r.name, CASE WHEN r.is_private THEN 'PRIVATE' ELSE 'PUBLIC' END,
           sm.new_id, r.owner_id, r.max_members,
           GREATEST(1, (SELECT COUNT(*) FROM legacy_import.room_members m WHERE m.room_id = r.id)),
           UPPER(SUBSTRING(REPLACE(UUID(), '-', ''), 1, 12)),
           (r.status = 'ACTIVE' AND r.is_private = 0)
    FROM legacy_import.rooms r LEFT JOIN legacy_scene_map sm ON sm.old_id = r.scene_id;

    INSERT INTO room_members (room_id, user_id, joined_at)
    SELECT room_id, user_id, joined_at FROM legacy_import.room_members;
    INSERT INTO tasks (id, user_id, title, description, due_date, status, created_at, updated_at)
    SELECT id, user_id, title, description, due_date, status, created_at, updated_at FROM legacy_import.tasks;
    INSERT INTO notes (id, user_id, title, content, created_at, updated_at)
    SELECT id, user_id, title, content, created_at, updated_at FROM legacy_import.notes;
    INSERT INTO pomodoro_settings (user_id, focus_minutes, break_minutes)
    SELECT user_id, focus_minutes, break_minutes FROM legacy_import.pomodoro_settings;
    INSERT INTO pomodoro_sessions (id, user_id, room_id, focus_minutes, break_minutes, started_at, ended_at, completed)
    SELECT id, user_id, room_id, focus_minutes, break_minutes, started_at, ended_at, completed
    FROM legacy_import.pomodoro_sessions;
    INSERT INTO study_stats (user_id, stat_date, total_focus_minutes, completed_sessions)
    SELECT user_id, stat_date, total_focus_minutes, completed_sessions FROM legacy_import.study_stats;
    INSERT INTO chat_messages (id, room_id, sender_id, sender_name, content, sent_at)
    SELECT id, room_id, sender_id, sender_name, content, sent_at FROM legacy_import.chat_messages;
    INSERT INTO user_preferences (user_id, space_id, music_track_id, music_volume)
    SELECT p.user_id, s.new_id, m.new_id, p.music_volume
    FROM legacy_import.user_preferences p
    LEFT JOIN legacy_scene_map s ON s.old_id = p.scene_id
    LEFT JOIN legacy_music_map m ON m.old_id = p.music_id;

    -- Old refresh tokens are deliberately not restored.
    COMMIT;
END$$
DELIMITER ;
CALL migrate_vstudy_legacy_once();
DROP PROCEDURE migrate_vstudy_legacy_once;
