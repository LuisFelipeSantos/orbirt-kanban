package com.portfolio.kanban;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChecklistRepository extends JpaRepository<ChecklistItem, Long> {
    List<ChecklistItem> findByTaskIdOrderByIdAsc(Long taskId);
    long countByTaskId(Long taskId);
    long countByTaskIdAndCompletedTrue(Long taskId);
    void deleteByTaskId(Long taskId);
    void deleteByTaskProjectId(Long projectId);
}
