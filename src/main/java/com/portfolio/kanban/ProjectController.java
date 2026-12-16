package com.portfolio.kanban;

import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.Valid;
import static com.portfolio.kanban.ApiModels.*;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectRepository projects;
    private final TaskRepository tasks;
    private final ChecklistRepository checklist;

    public ProjectController(ProjectRepository projects, TaskRepository tasks, ChecklistRepository checklist) {
        this.projects = projects;
        this.tasks = tasks;
        this.checklist = checklist;
    }

    @GetMapping
    public List<ProjectView> list() {
        return projects.findAll().stream().map(this::view).toList();
    }

    @GetMapping("/{id}")
    public ProjectView get(@PathVariable Long id) { return view(find(id)); }

    @PostMapping
    public ResponseEntity<ProjectView> create(@Valid @RequestBody ProjectInput input) {
        Project saved = projects.save(new Project(input.name().trim(), input.description(), color(input.color())));
        return ResponseEntity.created(URI.create("/api/projects/" + saved.getId())).body(view(saved));
    }

    @PutMapping("/{id}")
    public ProjectView update(@PathVariable Long id, @Valid @RequestBody ProjectInput input) {
        Project project = find(id);
        project.setName(input.name().trim());
        project.setDescription(input.description());
        project.setColor(color(input.color()));
        return view(projects.save(project));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        Project project = find(id);
        checklist.deleteByTaskProjectId(id);
        tasks.deleteByProjectId(id);
        projects.delete(project);
        return ResponseEntity.noContent().build();
    }

    private Project find(Long id) {
        return projects.findById(id).orElseThrow(() -> new NotFoundException("Projeto", id));
    }

    private ProjectView view(Project project) {
        return ProjectView.of(project, tasks.countByProjectId(project.getId()),
            tasks.countByProjectIdAndStatus(project.getId(), Task.Status.DONE));
    }

    private String color(String value) { return value == null ? "#2786E7" : value; }
}
