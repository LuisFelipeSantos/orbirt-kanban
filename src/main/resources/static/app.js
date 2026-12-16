const state = { projects: [], projectId: null, tasks: [], checklist: [], search: '', priority: 'ALL' };
const $ = (selector) => document.querySelector(selector);
const labels = { HIGH: 'Alta prioridade', MEDIUM: 'Média prioridade', LOW: 'Baixa prioridade' };
const columns = { TODO: '#tasksTodo', IN_PROGRESS: '#tasksProgress', DONE: '#tasksDone' };
let toastTimer;

async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  if (!response.ok) {
    let detail = {};
    try { detail = await response.json(); } catch (_) {}
    throw new Error(detail.error || `Erro ${response.status}`);
  }
  return response.status === 204 ? null : response.json();
}

function toast(message, error = false) {
  const element = $('#toast');
  element.textContent = message;
  element.className = `toast show${error ? ' error' : ''}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.className = 'toast', 3200);
}

function safe(text) {
  return String(text ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function dateLabel(value) {
  if (!value) return 'Sem prazo';
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' }).format(date);
}

async function loadProjects(preferredId = state.projectId) {
  state.projects = await api('/projects');
  const fromUrl = Number(new URLSearchParams(location.search).get('project'));
  const selected = preferredId || fromUrl;
  state.projectId = state.projects.some(project => project.id === selected)
    ? selected : (state.projects[0]?.id ?? null);
  renderProjects();
  await loadTasks();
}

function renderProjects() {
  $('#projectList').innerHTML = state.projects.map(project => `
    <button class="project-item ${project.id === state.projectId ? 'active' : ''}" data-project-id="${project.id}">
      <span class="project-swatch" style="background:${safe(project.color)}"></span>${safe(project.name)}
    </button>`).join('');
  const active = state.projects.find(project => project.id === state.projectId);
  $('#projectTitle').textContent = active?.name || 'Seus projetos';
  $('#breadcrumbProject').textContent = active?.name || 'Projetos';
  $('#projectDescription').textContent = active?.description || 'Planeje, acompanhe e entregue em um só lugar.';
  $('#newTaskButton').disabled = !active;
  $('#projectSettingsButton').disabled = !active;
  history.replaceState(null, '', active ? `?project=${active.id}` : location.pathname);
}

async function loadTasks() {
  state.tasks = state.projectId ? await api(`/projects/${state.projectId}/tasks`) : [];
  renderBoard();
}

function renderBoard() {
  const total = state.tasks.length;
  const progress = state.tasks.filter(task => task.status === 'IN_PROGRESS').length;
  const done = state.tasks.filter(task => task.status === 'DONE').length;
  $('#statTotal').textContent = total;
  $('#statProgress').textContent = progress;
  $('#statDone').textContent = done;
  const percent = total ? Math.round(done / total * 100) : 0;
  $('#statPercent').textContent = percent;
  $('#progressFill').style.width = `${percent}%`;

  const visible = state.tasks.filter(task =>
    (state.priority === 'ALL' || task.priority === state.priority) &&
    `${task.title} ${task.description || ''}`.toLocaleLowerCase('pt-BR').includes(state.search)
  );
  for (const [status, selector] of Object.entries(columns)) {
    const tasks = visible.filter(task => task.status === status);
    const count = state.tasks.filter(task => task.status === status).length;
    $({ TODO: '#countTodo', IN_PROGRESS: '#countProgress', DONE: '#countDone' }[status]).textContent = count;
    $(selector).innerHTML = tasks.length ? tasks.map(renderCard).join('')
      : '<div class="empty-column">Nenhuma tarefa nesta etapa</div>';
  }
}

function renderCard(task) {
  const overdue = task.dueDate && task.status !== 'DONE' && task.dueDate < new Date().toISOString().slice(0, 10);
  return `<article class="task-card" draggable="true" data-task-id="${task.id}" tabindex="0" role="button" aria-label="Editar ${safe(task.title)}">
    <div class="card-top"><span class="priority ${task.priority}">${labels[task.priority]}</span><button class="card-menu" data-edit-id="${task.id}" title="Editar tarefa" aria-label="Editar tarefa">···</button></div>
    <h4>${safe(task.title)}</h4><p>${safe(task.description || 'Sem descrição')}</p>
    <div class="card-bottom"><span class="due ${overdue ? 'overdue' : ''}">◷ ${dateLabel(task.dueDate)}</span>${task.checklistTotal ? `<span class="card-checklist">☑ ${task.checklistDone}/${task.checklistTotal}</span>` : ''}<span class="card-id">#${task.id}</span></div>
  </article>`;
}

function openProjectDialog(project = null) {
  const form = $('#projectForm');
  form.reset();
  form.elements.id.value = project?.id ?? '';
  form.elements.name.value = project?.name ?? '';
  form.elements.description.value = project?.description ?? '';
  form.elements.color.value = project?.color ?? '#7558d9';
  $('#projectDialogTitle').textContent = project ? 'Editar projeto' : 'Novo projeto';
  $('#saveProjectButton').textContent = project ? 'Salvar projeto' : 'Criar projeto';
  $('#deleteProjectButton').hidden = !project;
  $('#projectDialog').showModal();
  $('#projectForm [name=name]').focus();
}

function openTaskDialog(task = null, status = 'TODO') {
  const form = $('#taskForm');
  form.reset();
  form.elements.id.value = task?.id ?? '';
  form.elements.title.value = task?.title ?? '';
  form.elements.description.value = task?.description ?? '';
  form.elements.status.value = task?.status ?? status;
  form.elements.priority.value = task?.priority ?? 'MEDIUM';
  form.elements.dueDate.value = task?.dueDate ?? '';
  $('#taskDialogTitle').textContent = task ? 'Editar tarefa' : 'Nova tarefa';
  $('#deleteTaskButton').hidden = !task;
  $('#checklistPanel').hidden = !task;
  state.checklist = [];
  renderChecklist();
  $('#taskDialog').showModal();
  form.elements.title.focus();
  if (task) loadChecklist(task.id).catch(error => toast(error.message, true));
}

async function loadChecklist(taskId) {
  const items = await api(`/tasks/${taskId}/checklist`);
  if (Number($('#taskForm').elements.id.value) !== taskId || !$('#taskDialog').open) return;
  state.checklist = items;
  renderChecklist();
}

function renderChecklist() {
  const done = state.checklist.filter(item => item.completed).length;
  $('#checklistProgress').textContent = `${done}/${state.checklist.length}`;
  $('#checklistItems').innerHTML = state.checklist.length
    ? state.checklist.map(item => `<div class="checklist-item"><input type="checkbox" data-check-id="${item.id}" ${item.completed ? 'checked' : ''} aria-label="Concluir ${safe(item.text)}"><span class="${item.completed ? 'checked' : ''}">${safe(item.text)}</span><button type="button" data-remove-check-id="${item.id}" aria-label="Excluir item">×</button></div>`).join('')
    : '<p class="checklist-empty">Nenhum item ainda.</p>';
}

async function addChecklistItem() {
  const input = $('#checklistText');
  const text = input.value.trim();
  const taskId = Number($('#taskForm').elements.id.value);
  if (!taskId || !text) return;
  try {
    await api(`/tasks/${taskId}/checklist`, { method: 'POST', body: JSON.stringify({ text }) });
    input.value = '';
    await loadChecklist(taskId);
    await loadTasks();
    input.focus();
  } catch (error) { toast(error.message, true); }
}

async function updateChecklistItem(id, completed) {
  try {
    await api(`/checklist/${id}`, { method: 'PATCH', body: JSON.stringify({ completed }) });
    await loadChecklist(Number($('#taskForm').elements.id.value));
    await loadTasks();
  } catch (error) { toast(error.message, true); }
}

async function removeChecklistItem(id) {
  try {
    await api(`/checklist/${id}`, { method: 'DELETE' });
    await loadChecklist(Number($('#taskForm').elements.id.value));
    await loadTasks();
  } catch (error) { toast(error.message, true); }
}

async function saveProject(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form));
  const id = payload.id;
  delete payload.id;
  try {
    const project = await api(id ? `/projects/${id}` : '/projects', {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(payload)
    });
    $('#projectDialog').close();
    await loadProjects(project.id);
    toast(id ? 'Projeto atualizado' : 'Projeto criado');
  } catch (error) { toast(error.message, true); }
}

async function deleteProject() {
  const id = Number($('#projectForm').elements.id.value);
  const project = state.projects.find(item => item.id === id);
  if (!project || !confirm(`Excluir "${project.name}" e todas as tarefas?`)) return;
  try {
    await api(`/projects/${id}`, { method: 'DELETE' });
    $('#projectDialog').close();
    state.projectId = null;
    await loadProjects();
    toast('Projeto excluído');
  } catch (error) { toast(error.message, true); }
}

async function saveTask(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const payload = Object.fromEntries(new FormData(form));
  const id = payload.id;
  delete payload.id;
  payload.dueDate = payload.dueDate || null;
  try {
    await api(id ? `/tasks/${id}` : `/projects/${state.projectId}/tasks`, {
      method: id ? 'PUT' : 'POST', body: JSON.stringify(payload)
    });
    $('#taskDialog').close();
    await loadProjects(state.projectId);
    toast(id ? 'Tarefa atualizada' : 'Tarefa criada');
  } catch (error) { toast(error.message, true); }
}

async function deleteTask() {
  const id = $('#taskForm').elements.id.value;
  if (!id || !confirm('Excluir esta tarefa?')) return;
  try {
    await api(`/tasks/${id}`, { method: 'DELETE' });
    $('#taskDialog').close();
    await loadProjects(state.projectId);
    toast('Tarefa excluída');
  } catch (error) { toast(error.message, true); }
}

async function moveTask(id, status) {
  const task = state.tasks.find(item => item.id === id);
  if (!task || task.status === status) return;
  try {
    await api(`/tasks/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    await loadProjects(state.projectId);
    toast('Tarefa movida');
  } catch (error) { toast(error.message, true); }
}

$('#newProjectSide').addEventListener('click', () => openProjectDialog());
$('#projectSettingsButton').addEventListener('click', () => openProjectDialog(state.projects.find(project => project.id === state.projectId)));
$('#newTaskButton').addEventListener('click', () => openTaskDialog());
$('#projectForm').addEventListener('submit', saveProject);
$('#deleteProjectButton').addEventListener('click', deleteProject);
$('#taskForm').addEventListener('submit', saveTask);
$('#deleteTaskButton').addEventListener('click', deleteTask);
$('#addChecklistButton').addEventListener('click', addChecklistItem);
$('#checklistText').addEventListener('keydown', event => {
  if (event.key === 'Enter') { event.preventDefault(); addChecklistItem(); }
});
$('#checklistItems').addEventListener('change', event => {
  const input = event.target.closest('[data-check-id]');
  if (input) updateChecklistItem(Number(input.dataset.checkId), input.checked);
});
$('#checklistItems').addEventListener('click', event => {
  const button = event.target.closest('[data-remove-check-id]');
  if (button) removeChecklistItem(Number(button.dataset.removeCheckId));
});
$('#searchInput').addEventListener('input', event => { state.search = event.target.value.toLocaleLowerCase('pt-BR'); renderBoard(); });
$('#priorityFilter').addEventListener('change', event => { state.priority = event.target.value; renderBoard(); });

document.addEventListener('click', event => {
  const close = event.target.closest('[data-close]');
  if (close) document.getElementById(close.dataset.close).close();
  const project = event.target.closest('[data-project-id]');
  if (project) { state.projectId = Number(project.dataset.projectId); renderProjects(); loadTasks().catch(error => toast(error.message, true)); }
  const add = event.target.closest('[data-add-status]');
  if (add) openTaskDialog(null, add.dataset.addStatus);
  const card = event.target.closest('[data-task-id]');
  if (card) openTaskDialog(state.tasks.find(task => task.id === Number(card.dataset.taskId)));
});

document.addEventListener('keydown', event => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.classList?.contains('task-card')) {
    event.preventDefault();
    openTaskDialog(state.tasks.find(task => task.id === Number(event.target.dataset.taskId)));
  }
});

document.addEventListener('dragstart', event => {
  const card = event.target.closest('.task-card');
  if (!card) return;
  event.dataTransfer.setData('text/plain', card.dataset.taskId);
  event.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
});
document.addEventListener('dragend', event => event.target.closest('.task-card')?.classList.remove('dragging'));
document.querySelectorAll('.column').forEach(column => {
  column.addEventListener('dragover', event => { event.preventDefault(); column.classList.add('drag-over'); });
  column.addEventListener('dragleave', event => { if (!column.contains(event.relatedTarget)) column.classList.remove('drag-over'); });
  column.addEventListener('drop', event => {
    event.preventDefault();
    column.classList.remove('drag-over');
    moveTask(Number(event.dataTransfer.getData('text/plain')), column.dataset.status);
  });
});

loadProjects().catch(error => toast(`Não foi possível carregar o quadro: ${error.message}`, true));
