// app.js - Lista de Tareas con localStorage

// Clave de almacenamiento
const STORAGE_KEY = "todo_tasks_v1";

// Referencias a elementos del DOM
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const template = document.getElementById("task-item-template");

// Cargar tareas desde localStorage
let tasks = loadTasks();

// Renderizar tareas al inicio
renderTasks();

// ----------------------------
// 🎯 EVENTOS PRINCIPALES
// ----------------------------

// Evento para agregar una nueva tarea
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = "";
});

// Evento delegado para botones dentro de la lista
list.addEventListener("click", e => {
  const li = e.target.closest("li");
  if (!li) return;
  const id = li.dataset.id;

  if (e.target.matches(".delete-btn")) {
    deleteTask(id);
  } else if (e.target.matches(".edit-btn")) {
    startEdit(li, id);
  } else if (e.target.matches(".save-edit-btn")) {
    const editInput = li.querySelector(".task-input-edit");
    saveEdit(id, editInput.value.trim());
  } else if (e.target.matches(".cancel-edit-btn")) {
    renderTasks();
  }
});

// ----------------------------
// 💾 FUNCIONES CRUD
// ----------------------------

// Cargar tareas guardadas
function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error("Error cargando tareas:", err);
    return [];
  }
}

// Guardar tareas en localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Crear nueva tarea
function addTask(text) {
  const task = {
    id: generateId(),
    text,
    createdAt: Date.now()
  };
  tasks.push(task);
  saveTasks();
  renderTasks();
}

// Eliminar tarea
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

// Actualizar tarea
function updateTask(id, newText) {
  const task = tasks.find(t => t.id === id);
  if (task) {
    task.text = newText;
    saveTasks();
    renderTasks();
  }
}

// ----------------------------
// 🧩 FUNCIONES DE INTERFAZ
// ----------------------------

// Renderizar todas las tareas en la lista
function renderTasks() {
  list.innerHTML = "";
  if (tasks.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No hay tareas. Agrega una arriba.";
    li.style.opacity = "0.7";
    list.appendChild(li);
    return;
  }

  tasks.forEach(task => {
    const node = template.content.cloneNode(true);
    const li = node.querySelector("li");
    li.dataset.id = task.id;
    li.querySelector(".task-text").textContent = task.text;
    list.appendChild(node);
  });
}

// Iniciar modo edición sin perder el id
function startEdit(li, id) {
  if (id) li.dataset.id = id;

  const currentText = li.querySelector(".task-text")?.textContent ?? "";

  li.innerHTML = ""; // Limpiar contenido del li, pero mantener el elemento

  // Input de edición
  const inputEdit = document.createElement("input");
  inputEdit.className = "task-input-edit";
  inputEdit.value = currentText;
  inputEdit.setAttribute("aria-label", "Editar tarea");

  // Div de acciones
  const actionsDiv = document.createElement("div");
  actionsDiv.className = "actions";

  const saveBtn = document.createElement("button");
  saveBtn.type = "button";
  saveBtn.className = "save-edit-btn";
  saveBtn.textContent = "Guardar";

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.className = "cancel-edit-btn";
  cancelBtn.textContent = "Cancelar";

  actionsDiv.appendChild(saveBtn);
  actionsDiv.appendChild(cancelBtn);

  li.appendChild(inputEdit);
  li.appendChild(actionsDiv);

  inputEdit.focus();

  // Guardar con Enter, cancelar con Escape
  inputEdit.addEventListener("keydown", e => {
    if (e.key === "Enter") saveEdit(id, inputEdit.value.trim());
    if (e.key === "Escape") renderTasks();
  });
}

// Guardar edición
function saveEdit(id, newText) {
  if (!newText) {
    alert("La tarea no puede estar vacía.");
    return;
  }
  updateTask(id, newText);
}

// ----------------------------
// 🔧 FUNCIONES AUXILIARES
// ----------------------------

// Generar un ID aleatorio
function generateId() {
  if (window.crypto && crypto.getRandomValues) {
    const arr = new Uint32Array(2);
    crypto.getRandomValues(arr);
    return Array.from(arr).map(n => n.toString(36)).join("");
  }
  return Math.random().toString(36).slice(2, 10);
}
