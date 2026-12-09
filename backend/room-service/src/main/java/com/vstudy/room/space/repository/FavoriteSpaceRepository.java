package com.vstudy.room.space.repository;
import com.vstudy.room.space.entity.FavoriteSpace;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface FavoriteSpaceRepository extends JpaRepository<FavoriteSpace, Long> {
    List<FavoriteSpace> findByUserIdOrderByIdDesc(Long userId);
    Optional<FavoriteSpace> findByUserIdAndSpaceId(Long userId, Long spaceId);
}
