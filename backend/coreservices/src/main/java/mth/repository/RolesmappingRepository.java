package mth.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import jakarta.transaction.Transactional;
import mth.models.Rolesmapping;

@Repository
public interface RolesmappingRepository extends JpaRepository<Rolesmapping, Long> {
    
    @Transactional
    @Modifying
    @Query("DELETE FROM Rolesmapping r WHERE r.role.role = :roleId")
    void deleteByRoleId(Long roleId);
}
