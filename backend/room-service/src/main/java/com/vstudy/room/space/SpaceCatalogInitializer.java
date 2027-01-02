package com.vstudy.room.space;

import com.vstudy.room.space.entity.Space;
import com.vstudy.room.space.repository.SpaceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/** Ensures the built-in shared scene catalog is present, including in databases created earlier. */
@Component
public class SpaceCatalogInitializer implements CommandLineRunner {
    private final SpaceRepository spaces;

    public SpaceCatalogInitializer(SpaceRepository spaces) {
        this.spaces = spaces;
    }

    @Override
    public void run(String... args) {
        catalog().stream()
                .filter(space -> !spaces.existsByName(space.getName()))
                .forEach(spaces::save);
    }

    private List<Space> catalog() {
        return List.of(
                new Space("Café ngày mưa", "RAIN", "Góc café ấm nhìn ra phố mưa.", "/scenes/photo-1501339847302-ac426a4a7cbb.jpg"),
                new Space("Thư viện gỗ sáng", "LIBRARY", "Phòng đọc rộng với ánh sáng tự nhiên.", "/scenes/photo-1507842217343-583bb7270b66.jpg"),
                new Space("Phòng đọc cổ điển", "LIBRARY", "Không gian đọc sách yên tĩnh và ấm áp.", "/scenes/photo-1506880018603-83d5b814b5a6.jpg"),
                new Space("Cabin giữa rừng", "CABIN", "Căn cabin nhỏ giữa rừng xanh.", "/scenes/photo-1448375240586-882707db888b.jpg"),
                new Space("Rừng thông buổi sớm", "THIEN_NHIEN", "Ánh nắng sớm len qua những hàng cây.", "/scenes/photo-1441974231531-c6227db76b6e.jpg"),
                new Space("Thác nước xanh", "WATERFALL", "Thác nước giữa thung lũng nhiều cây.", "/scenes/photo-1432405972618-c60b0225b8f9.jpg"),
                new Space("Bãi biển yên bình", "BEACH", "Bờ biển thoáng đãng dưới nắng dịu.", "/scenes/photo-1507525428034-b723cf961d3e.jpg"),
                new Space("Mặt biển xanh", "BEACH", "Sóng biển xanh nhìn từ bờ cát.", "/scenes/photo-1518837695005-2083093ee35b.jpg"),
                new Space("Dãy núi tuyết", "MOUNTAIN", "Khung cảnh núi cao và mây trắng.", "/scenes/photo-1464822759023-fed622ff2c3b.jpg"),
                new Space("Hồ trên núi", "MOUNTAIN", "Mặt hồ phẳng lặng giữa núi rừng.", "/scenes/photo-1470770841072-f978cf4d019e.jpg"),
                new Space("Bình minh bên hồ", "SUNSET", "Sắc trời dịu nhẹ lúc mặt trời lên.", "/scenes/photo-1470252649378-9c29740c9fa8.jpg"),
                new Space("Thành phố về đêm", "CITY", "Ánh đèn thành phố lúc trời tối.", "/scenes/photo-1519501025264-65ba15a82390.jpg"),
                new Space("Phố Tokyo", "CITY", "Phố thị rực sáng khi đêm xuống.", "/scenes/photo-1519608487953-e999c86e7455.jpg"),
                new Space("Bàn học cạnh cửa sổ", "STUDY", "Bàn làm việc sáng sủa, gọn gàng.", "/scenes/photo-1497366754035-f200968a6e72.jpg"),
                new Space("Góc vườn xanh", "GARDEN", "Nhiều cây xanh trong một góc nhỏ yên tĩnh.", "/scenes/photo-1497250681960-ef046c08a56e.jpg"),
                new Space("Bầu trời đầy sao", "NIGHT", "Bầu trời đêm và dãy núi xa.", "/scenes/photo-1519681393784-d120267933ba.jpg"),
                new Space("Sa mạc bình minh", "DESERT", "Đồi cát trong ánh sáng ban mai.", "/scenes/photo-1509316785289-025f5b846b35.jpg"),
                new Space("Vườn Nhật tĩnh lặng", "GARDEN", "Khu vườn xanh với lối đi thanh bình.", "/scenes/photo-1518531933037-91b2f5f229cc.jpg"),
                new Space("Phòng khách ấm áp", "HOME", "Phòng khách nhẹ nhàng để học và đọc.", "/scenes/photo-1493663284031-b7e3aefcae8e.jpg"),
                new Space("Ngôi nhà ven hồ", "HOME", "Ngôi nhà yên bình bên mặt nước.", "/scenes/photo-1480074568708-e7b720bb3f09.jpg"),
                new Space("Hồ cá Koi buổi chiều", "GARDEN", "Hồ cá Koi vào buổi chiều.", null, "/scenes/koi-pond-afternoon-wallsflow-com.mp4"),
                new Space("Thác nước nhỏ Liyue", "WATERFALL", "Khung cảnh thác nước nhỏ ở Liyue.", null, "/scenes/liyue-small-waterfalls-wallsflow-com.mp4"),
                new Space("Wired Coroner – Steam Bar", "CITY", "Khung cảnh Steam Bar.", null, "/scenes/wired-coroner-on-steam-bar-displaced-yr-2152-wallsflow-com.mp4"),
                new Space("Hòa nhạc ếch pixel", "NIGHT", "Ban nhạc ếch bên đống lửa trong rừng.", null, "/scenes/ad-spiram-frog-concert-pixel-art-with-sound-wallsflow-com.mp4"),
                new Space("Dòng sông xanh kỳ ảo", "THIEN_NHIEN", "Dòng sông xanh trong khu rừng kỳ ảo.", null, "/scenes/blue-fantasy-river-wallsflow-com.mp4"),
                new Space("Phòng ấm dưới trăng", "HOME", "Căn phòng nhìn ra bầu trời đêm trăng sáng.", null, "/scenes/cozy-room-2-wallsflow-com.mp4"),
                new Space("Nhà nhỏ giữa đồng hoa", "GARDEN", "Ngôi nhà nhỏ bên hồ giữa đồng hoa.", null, "/scenes/ghibli-cottage-meadow.mp4"),
                new Space("Đường tàu lúc hoàng hôn", "SUNSET", "Đường tàu ven mặt nước trong ánh chiều tà.", null, "/scenes/video-project-wallsflow-com.mp4")
        );
    }
}
