package com.portfolio.kanban;

public class NotFoundException extends RuntimeException {
    public NotFoundException(String resource, Long id) {
        super(resource + " " + id + " não encontrado");
    }
}
