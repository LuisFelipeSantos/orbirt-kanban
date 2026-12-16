# Orbit Kanban

Um gerenciador visual de projetos e tarefas criado com **Java 17**, **Spring Boot 4.2**, **Spring Data JPA**, **H2** e JavaScript sem framework. O quadro permite organizar tarefas entre **A fazer**, **Em andamento** e **Concluído**.

## Funcionalidades

- Projetos com nome, descrição, cor e indicadores de progresso
- Edição e exclusão de projetos pela interface
- Tarefas com descrição, prioridade e prazo
- Checklist por tarefa, com progresso visível nos cartões
- Arrastar cartões entre colunas ou alterar a etapa pelo formulário
- Busca e filtro por prioridade
- Validação de dados e respostas de erro da API
- Banco H2 salvo em `data/` para manter as tarefas entre execuções
- Dados de demonstração na primeira inicialização
- CI com GitHub Actions

## Executar

Requisitos: JDK 17 ou superior e Maven 3.6.3 ou superior.

```bash
mvn spring-boot:run
```

Abra [http://localhost:8080](http://localhost:8080). Para executar os testes e gerar um arquivo JAR:

```bash
mvn verify
java -jar target/kanban-java-1.0.0.jar
```

No computador onde este projeto foi criado, `iniciar-kanban.cmd` usa os caminhos locais de Java e Maven e pode ser aberto com dois cliques.

## API REST

| Método | Rota | Ação |
| --- | --- | --- |
| GET | `/api/projects` | Lista projetos com indicadores |
| GET | `/api/projects/{id}` | Consulta um projeto |
| POST | `/api/projects` | Cria um projeto |
| PUT | `/api/projects/{id}` | Atualiza um projeto |
| DELETE | `/api/projects/{id}` | Exclui projeto e tarefas |
| GET | `/api/projects/{id}/tasks` | Lista tarefas do projeto |
| POST | `/api/projects/{id}/tasks` | Cria tarefa |
| PUT | `/api/tasks/{id}` | Atualiza tarefa |
| PATCH | `/api/tasks/{id}/status` | Move tarefa |
| DELETE | `/api/tasks/{id}` | Exclui tarefa |
| GET | `/api/tasks/{id}/checklist` | Lista itens do checklist |
| POST | `/api/tasks/{id}/checklist` | Adiciona item |
| PATCH | `/api/checklist/{id}` | Marca ou desmarca item |
| DELETE | `/api/checklist/{id}` | Exclui item |

Exemplo de tarefa:

```json
{
  "title": "Criar tela inicial",
  "description": "Montar o layout responsivo",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2026-12-20"
}
```

Valores de `status`: `TODO`, `IN_PROGRESS`, `DONE`. Valores de `priority`: `LOW`, `MEDIUM`, `HIGH`.

## Estrutura

```text
src/main/java/com/portfolio/kanban/  Entidades, repositórios e API
src/main/resources/static/            Interface web
src/test/                             Testes de domínio
.github/workflows/ci.yml              Compilação automática
```

## Observações

O projeto foi feito como aplicação local de portfólio e não tem autenticação. Se for hospedado publicamente, adicione controle de acesso e use um banco de dados adequado ao ambiente de produção.
