-- Run after taking a database backup. Preserves references to identical scenes.
DELIMITER //
CREATE PROCEDURE fix_space_media()
BEGIN
    DECLARE unknown_refs INT DEFAULT 0;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;
    SELECT COUNT(*) INTO unknown_refs
    FROM information_schema.KEY_COLUMN_USAGE
    WHERE REFERENCED_TABLE_SCHEMA = DATABASE() AND REFERENCED_TABLE_NAME = 'study_spaces'
      AND TABLE_NAME NOT IN ('favorite_spaces', 'study_rooms', 'user_preferences');
    IF unknown_refs > 0 THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Unknown study_spaces references; review migration first';
    END IF;
    CREATE TEMPORARY TABLE space_merge AS
    SELECT duplicate.id AS old_id, MIN(original.id) AS keep_id
    FROM study_spaces duplicate JOIN study_spaces original
      ON original.id < duplicate.id
      AND BINARY original.name = BINARY duplicate.name
      AND BINARY original.category = BINARY duplicate.category
      AND (BINARY original.image_url <=> BINARY duplicate.image_url)
      AND (BINARY original.video_url <=> BINARY duplicate.video_url)
    GROUP BY duplicate.id;
    START TRANSACTION;
    UPDATE study_rooms r JOIN space_merge m ON r.space_id = m.old_id SET r.space_id = m.keep_id;
    UPDATE IGNORE favorite_spaces f JOIN space_merge m ON f.space_id = m.old_id SET f.space_id = m.keep_id;
    DELETE f FROM favorite_spaces f JOIN space_merge m ON f.space_id = m.old_id;
    IF EXISTS (SELECT 1 FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'user_preferences') THEN
        UPDATE user_preferences p JOIN space_merge m ON p.space_id = m.old_id SET p.space_id = m.keep_id;
    END IF;
    DELETE s FROM study_spaces s JOIN space_merge m ON s.id = m.old_id;
    -- Replace only the built-in catalog URLs with bundled media.
    UPDATE study_spaces SET image_url = '/scenes/photo-1501339847302-ac426a4a7cbb.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1507842217343-583bb7270b66.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1507842217343-583bb7270b66%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1506880018603-83d5b814b5a6.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1448375240586-882707db888b.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1448375240586-882707db888b%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1441974231531-c6227db76b6e.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1432405972618-c60b0225b8f9.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1507525428034-b723cf961d3e.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1518837695005-2083093ee35b.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1518837695005-2083093ee35b%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1464822759023-fed622ff2c3b.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1470770841072-f978cf4d019e.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1470252649378-9c29740c9fa8.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1519501025264-65ba15a82390.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1519501025264-65ba15a82390%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1519608487953-e999c86e7455.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1519608487953-e999c86e7455%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1497366754035-f200968a6e72.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1497366754035-f200968a6e72%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1497250681960-ef046c08a56e.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1497250681960-ef046c08a56e%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1519681393784-d120267933ba.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1519681393784-d120267933ba%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1509316785289-025f5b846b35.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1509316785289-025f5b846b35%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1518531933037-91b2f5f229cc.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1493663284031-b7e3aefcae8e.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e%';
    UPDATE study_spaces SET image_url = '/scenes/photo-1480074568708-e7b720bb3f09.jpg' WHERE image_url LIKE 'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09%';
    COMMIT;
    DROP TEMPORARY TABLE space_merge;
END//
DELIMITER ;
CALL fix_space_media();
DROP PROCEDURE fix_space_media;
