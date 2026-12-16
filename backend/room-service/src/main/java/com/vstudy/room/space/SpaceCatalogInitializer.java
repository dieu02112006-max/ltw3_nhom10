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
                new Space("Café ngày mưa", "RAIN", "Góc café ấm nhìn ra phố mưa.", "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1800&q=88"),
                new Space("Thư viện gỗ sáng", "LIBRARY", "Phòng đọc rộng với ánh sáng tự nhiên.", "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1800&q=88"),
                new Space("Phòng đọc cổ điển", "LIBRARY", "Không gian đọc sách yên tĩnh và ấm áp.", "https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?auto=format&fit=crop&w=1800&q=88"),
                new Space("Cabin giữa rừng", "CABIN", "Căn cabin nhỏ giữa rừng xanh.", "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1800&q=88"),
                new Space("Rừng thông buổi sớm", "THIEN_NHIEN", "Ánh nắng sớm len qua những hàng cây.", "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1800&q=88"),
                new Space("Thác nước xanh", "WATERFALL", "Thác nước giữa thung lũng nhiều cây.", "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1800&q=88"),
                new Space("Bãi biển yên bình", "BEACH", "Bờ biển thoáng đãng dưới nắng dịu.", "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1800&q=88"),
                new Space("Mặt biển xanh", "BEACH", "Sóng biển xanh nhìn từ bờ cát.", "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1800&q=88"),
                new Space("Dãy núi tuyết", "MOUNTAIN", "Khung cảnh núi cao và mây trắng.", "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1800&q=88"),
                new Space("Hồ trên núi", "MOUNTAIN", "Mặt hồ phẳng lặng giữa núi rừng.", "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1800&q=88"),
                new Space("Bình minh bên hồ", "SUNSET", "Sắc trời dịu nhẹ lúc mặt trời lên.", "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1800&q=88"),
                new Space("Thành phố về đêm", "CITY", "Ánh đèn thành phố lúc trời tối.", "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1800&q=88"),
                new Space("Phố Tokyo", "CITY", "Phố thị rực sáng khi đêm xuống.", "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1800&q=88"),
                new Space("Bàn học cạnh cửa sổ", "STUDY", "Bàn làm việc sáng sủa, gọn gàng.", "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=88"),
                new Space("Góc vườn xanh", "GARDEN", "Nhiều cây xanh trong một góc nhỏ yên tĩnh.", "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1800&q=88"),
                new Space("Bầu trời đầy sao", "NIGHT", "Bầu trời đêm và dãy núi xa.", "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1800&q=88"),
                new Space("Sa mạc bình minh", "DESERT", "Đồi cát trong ánh sáng ban mai.", "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=1800&q=88"),
                new Space("Vườn Nhật tĩnh lặng", "GARDEN", "Khu vườn xanh với lối đi thanh bình.", "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1800&q=88"),
                new Space("Phòng khách ấm áp", "HOME", "Phòng khách nhẹ nhàng để học và đọc.", "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&w=1800&q=88"),
                new Space("Ngôi nhà ven hồ", "HOME", "Ngôi nhà yên bình bên mặt nước.", "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?auto=format&fit=crop&w=1800&q=88")
        );
    }
}
