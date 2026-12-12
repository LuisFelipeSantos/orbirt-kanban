package com.portfolio.kanban;

import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DemoData implements CommandLineRunner {
    private final ProjectRepository projects;
    private final TaskRepository tasks;

    public DemoData(ProjectRepository projects, TaskRepository tasks) {
        this.projects = projects;
        this.tasks = tasks;
    }

    @Override
    public void run(String... args) {
        if (projects.count() > 0) return;
        Project project = projects.save(new Project("Lançamento do portfólio",
            "Um quadro de exemplo para explorar o Kanban.", "#7558D9"));
        tasks.save(new Task(project, "Planejar as próximas entregas", "Definir escopo e prioridades.",
            Task.Status.TODO, Task.Priority.HIGH, LocalDate.now().plusDays(7)));
        tasks.save(new Task(project, "Criar o painel Kanban", "Montar colunas e cartões interativos.",
            Task.Status.IN_PROGRESS, Task.Priority.MEDIUM, LocalDate.now().plusDays(4)));
        tasks.save(new Task(project, "Configurar projeto Java", "Spring Boot, Maven e banco H2.",
            Task.Status.DONE, Task.Priority.LOW, null));
    }
}
