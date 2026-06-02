package mth.repository;

import mth.models.Tasks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TasksRepository extends JpaRepository<Tasks, Long> {
    java.util.List<Tasks> findByAssignedRole(Long assignedRole);
    java.util.List<Tasks> findByAssignedRoleIsNull();
    java.util.List<Tasks> findByOwnerEmail(String ownerEmail);
}
