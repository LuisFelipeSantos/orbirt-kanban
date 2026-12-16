package com.portfolio.kanban;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import static com.portfolio.kanban.ApiModels.*;

@RestController
@RequestMapping("/api")
public class ChecklistController {
    private final TaskRepository tasks;
    private final ChecklistRepository checklist;

    public ChecklistController(TaskRepository tasks, ChecklistRepository checklist) {
        this.tasks = tasks;
        this.checklist = checklist;
    }

    @GetMapping("/tasks/{taskId}/checklist")
    public List<ChecklistView> list(@PathVariable Long taskId) {
        findTask(taskId);
        return checklist.findByTaskIdOrderByIdAsc(taskId).stream().map(ChecklistView::of).toList();
    }

    @PostMapping("/tasks/{taskId}/checklist")
    public ResponseEntity<ChecklistView> create(@PathVariable Long taskId, @Valid @RequestBody ChecklistInput input) {
        ChecklistItem saved = checklist.save(new ChecklistItem(findTask(taskId), input.text().trim()));
        return ResponseEntity.created(URI.create("/api/checklist/" + saved.getId())).body(ChecklistView.of(saved));
    }

    @PatchMapping("/checklist/{id}")
    public ChecklistView update(@PathVariable Long id, @Valid @RequestBody ChecklistUpdate input) {
        ChecklistItem item = findItem(id);
        item.setCompleted(input.completed());
        return ChecklistView.of(checklist.save(item));
    }

    @DeleteMapping("/checklist/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        checklist.delete(findItem(id));
        return ResponseEntity.noContent().build();
    }

    private Task findTask(Long id) {
        return tasks.findById(id).orElseThrow(() -> new NotFoundException("Tarefa", id));
    }

    private ChecklistItem findItem(Long id) {
        return checklist.findById(id).orElseThrow(() -> new NotFoundException("Item", id));
    }
}
