package com.portfolio.kanban;

import java.time.Instant;
import java.time.LocalDate;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class ApiModels {
    private ApiModels() {}

    public record ProjectInput(
        @NotBlank @Size(max = 80) String name,
        @Size(max = 500) String description,
        @Pattern(regexp = "#[0-9a-fA-F]{6}") String color
    ) {}

    public record ProjectView(Long id, String name, String description, String color, Instant createdAt,
                              long total, long done) {
        static ProjectView of(Project project, long total, long done) {
            return new ProjectView(project.getId(), project.getName(), project.getDescription(),
                project.getColor(), project.getCreatedAt(), total, done);
        }
    }

    public record TaskInput(
        @NotBlank @Size(max = 120) String title,
        @Size(max = 1000) String description,
        @NotNull Task.Status status,
        @NotNull Task.Priority priority,
        LocalDate dueDate
    ) {}

    public record MoveInput(@NotNull Task.Status status) {}

    public record TaskView(Long id, Long projectId, String title, String description,
                           Task.Status status, Task.Priority priority, LocalDate dueDate,
                           Instant createdAt, Instant updatedAt, long checklistTotal, long checklistDone) {
        static TaskView of(Task task, long checklistTotal, long checklistDone) {
            return new TaskView(task.getId(), task.getProject().getId(), task.getTitle(),
                task.getDescription(), task.getStatus(), task.getPriority(), task.getDueDate(),
                task.getCreatedAt(), task.getUpdatedAt(), checklistTotal, checklistDone);
        }
    }

    public record ChecklistInput(@NotBlank @Size(max = 200) String text) {}
    public record ChecklistUpdate(@NotNull Boolean completed) {}
    public record ChecklistView(Long id, Long taskId, String text, boolean completed) {
        static ChecklistView of(ChecklistItem item) {
            return new ChecklistView(item.getId(), item.getTask().getId(), item.getText(), item.isCompleted());
        }
    }
}
