package com.portfolio.kanban;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class TaskTest {
    @Test
    void updatesFieldsAndMovesAcrossColumns() {
        Project project = new Project("Portfólio", "Quadro de exemplo", "#7558D9");
        Task task = new Task(project, "Planejar", null, Task.Status.TODO, Task.Priority.LOW, null);

        task.update("Desenvolver", "Criar a interface", Task.Status.IN_PROGRESS,
            Task.Priority.HIGH, LocalDate.of(2026, 12, 20));
        assertEquals("Desenvolver", task.getTitle());
        assertEquals(Task.Priority.HIGH, task.getPriority());
        assertEquals(LocalDate.of(2026, 12, 20), task.getDueDate());

        task.move(Task.Status.DONE);
        assertEquals(Task.Status.DONE, task.getStatus());
        assertNotNull(task.getUpdatedAt());
    }
}
