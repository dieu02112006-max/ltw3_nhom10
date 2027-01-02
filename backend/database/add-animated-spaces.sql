-- Add local animated scenes. Safe to run more than once.
INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Hồ cá Koi buổi chiều', 'GARDEN', 'Hồ cá Koi vào buổi chiều.', NULL, '/scenes/koi-pond-afternoon-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Hồ cá Koi buổi chiều');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Thác nước nhỏ Liyue', 'WATERFALL', 'Khung cảnh thác nước nhỏ ở Liyue.', NULL, '/scenes/liyue-small-waterfalls-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Thác nước nhỏ Liyue');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Wired Coroner – Steam Bar', 'CITY', 'Khung cảnh Steam Bar.', NULL, '/scenes/wired-coroner-on-steam-bar-displaced-yr-2152-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Wired Coroner – Steam Bar');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Hòa nhạc ếch pixel', 'NIGHT', 'Ban nhạc ếch bên đống lửa trong rừng.', NULL, '/scenes/ad-spiram-frog-concert-pixel-art-with-sound-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Hòa nhạc ếch pixel');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Dòng sông xanh kỳ ảo', 'THIEN_NHIEN', 'Dòng sông xanh trong khu rừng kỳ ảo.', NULL, '/scenes/blue-fantasy-river-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Dòng sông xanh kỳ ảo');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Phòng ấm dưới trăng', 'HOME', 'Căn phòng nhìn ra bầu trời đêm trăng sáng.', NULL, '/scenes/cozy-room-2-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Phòng ấm dưới trăng');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Nhà nhỏ giữa đồng hoa', 'GARDEN', 'Ngôi nhà nhỏ bên hồ giữa đồng hoa.', NULL, '/scenes/ghibli-cottage-meadow.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Nhà nhỏ giữa đồng hoa');

INSERT INTO study_spaces (name, category, description, image_url, video_url)
SELECT 'Đường tàu lúc hoàng hôn', 'SUNSET', 'Đường tàu ven mặt nước trong ánh chiều tà.', NULL, '/scenes/video-project-wallsflow-com.mp4'
WHERE NOT EXISTS (SELECT 1 FROM study_spaces WHERE name = 'Đường tàu lúc hoàng hôn');
