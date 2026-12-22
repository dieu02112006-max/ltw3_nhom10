package com.vstudy.room.space.service;

import com.vstudy.room.space.entity.Space;
import com.vstudy.room.space.repository.SpaceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class SpaceDataInitializer implements CommandLineRunner {
    private final SpaceRepository spaces;
    public SpaceDataInitializer(SpaceRepository spaces) { this.spaces = spaces; }
    @Override public void run(String... args) {
        if (spaces.count() > 0) return;
        spaces.saveAll(List.of(
            new Space("Thư viện yên tĩnh", "YEN_TINH", "Không gian tập trung, hạn chế tiếng ồn.", null),
            new Space("Góc cà phê", "CA_PHE", "Không khí thoải mái để học cùng bạn bè.", null),
            new Space("Thiên nhiên", "THIEN_NHIEN", "Khung cảnh xanh giúp thư giãn khi học.", null),
            new Space("Phòng tối giản", "TOI_GIAN", "Không gian gọn gàng, ít xao nhãng.", null)
        ));
    }
}
