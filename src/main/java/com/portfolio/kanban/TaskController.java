package com.portfolio.kanban;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import static com.portfolio.kanban.ApiModels.*;

@RestController
@RequestMapping("/api")
public class TaskController {
    private final ProjectRepository projects;
    private final TaskRepository tasks;
    private final ChecklistRepository checklist;

    public TaskController(ProjectRepository projects, TaskRepository tasks, ChecklistRepository checklist) {
        this.projects = projects;
        this.tasks = tasks;
        this.checklist = checklist;
    }

    @GetMapping("/projects/{projectId}/tasks")
    public List<TaskView> list(@PathVariable Long projectId) {
        findProject(projectId);
        return tasks.findByProjectIdOrderByCreatedAtAsc(projectId).stream().map(this::view).toList();
    }

    @PostMapping("/projects/{projectId}/tasks")
    public ResponseEntity<TaskView> create(@PathVariable Long projectId, @Valid @RequestBody TaskInput input) {
        Task task = tasks.save(new Task(findProject(projectId), input.title().trim(), input.description(),
            input.status(), input.priority(), input.dueDate()));
        return ResponseEntity.created(URI.create("/api/tasks/" + task.getId())).body(view(task));
    }

    @PutMapping("/tasks/{id}")
    public TaskView update(@PathVariable Long id, @Valid @RequestBody TaskInput input) {
        Task task = findTask(id);
        task.update(input.title().trim(), input.description(), input.status(), input.priority(), input.dueDate());
        return view(tasks.save(task));
    }

    @PatchMapping("/tasks/{id}/status")
    public TaskView move(@PathVariable Long id, @Valid @RequestBody MoveInput input) {
        Task task = findTask(id);
        task.move(input.status());
        return view(tasks.save(task));
    }

    @DeleteMapping("/tasks/{id}")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        Task task = findTask(id);
        checklist.deleteByTaskId(id);
        tasks.delete(task);
        return ResponseEntity.noContent().build();
    }

    private Project findProject(Long id) {
        return projects.findById(id).orElseThrow(() -> new NotFoundException("Projeto", id));
    }

    private Task findTask(Long id) {
        return tasks.findById(id).orElseThrow(() -> new NotFoundException("Tarefa", id));
    }

    private TaskView view(Task task) {
        return TaskView.of(task, checklist.countByTaskId(task.getId()),
            checklist.countByTaskIdAndCompletedTrue(task.getId()));
    }
}
