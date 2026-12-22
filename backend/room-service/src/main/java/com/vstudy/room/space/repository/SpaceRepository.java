package com.vstudy.room.space.repository;
import com.vstudy.room.space.entity.Space;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface SpaceRepository extends JpaRepository<Space, Long> {
    List<Space> findAllByOrderByCategoryAscNameAsc();
    List<Space> findByCategoryIgnoreCaseOrderByNameAsc(String category);
    boolean existsByName(String name);
}
