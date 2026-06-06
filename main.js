// Store tasks data
let tasks = [];
let selectedPriority = "High";

document.addEventListener("DOMContentLoaded", function () {
  loadTasks();
  setupEventListeners();
});

async function loadTasks() {
  try {
    const response = await fetch("./data.json");
    if (!response.ok) throw new Error("Failed to load tasks");
    const data = await response.json();
    tasks = data.tasks;
    renderTasks();
  } catch (error) {
    console.error("Error loading tasks:", error);

    tasks = [];
  }
}

function renderTasks() {
  const container = document.getElementById("taskListContainer");
  container.innerHTML = "";

  tasks.forEach((task) => {
    const taskElement = createTaskElement(task);
    container.appendChild(taskElement);
  });
}

function createTaskElement(task) {
  const div = document.createElement("div");
  div.className = "d-flex align-items-center gap-3 p-3 mb-3 bg-light rounded";
  div.dataset.taskId = task.id;

  const priorityColors = {
    High: "bg-danger",
    Medium: "bg-warning",
    Low: "bg-success",
  };

  const priorityColor = priorityColors[task.priority] || "bg-secondary";

  div.innerHTML = `
    <div class="flex-grow-1">
      <small class="text-muted">Task</small>
      <p class="m-0 fw-semibold">${escapeHtml(task.name)}</p>
    </div>
    <div class="text-center">
      <small class="text-muted d-block">Priority</small>
      <span class="badge ${priorityColor}">${task.priority}</span>
    </div>
    <span class="badge bg-secondary">${task.status}</span>
    <button class="btn btn-sm delete-task-btn" title="Delete" style="color: #dc2626;">
      <i class="fas fa-trash"></i>
    </button>
  `;

  const deleteBtn = div.querySelector(".delete-task-btn");
  deleteBtn.addEventListener("click", function () {
    deleteTask(task.id);
  });

  return div;
}

function setupEventListeners() {
  const priorityButtons = document.querySelectorAll(".priority-btn");
  priorityButtons.forEach((btn) => {
    btn.addEventListener("click", function () {
      priorityButtons.forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      selectedPriority = this.dataset.priority;
    });
  });

  const addBtn = document.querySelector(".modal-footer .btn-primary");
  addBtn.addEventListener("click", addTask);

  const taskInput = document.getElementById("taskInput");
  taskInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
      addTask();
    }
  });

  const modal = document.getElementById("addTaskModal");
  modal.addEventListener("show.bs.modal", function () {
    const taskInput = document.getElementById("taskInput");
    taskInput.value = "";
    taskInput.focus();
    selectedPriority = "High";
    document.querySelector(".priority-btn.active").classList.remove("active");
    document
      .querySelector('.priority-btn[data-priority="High"]')
      .classList.add("active");
    // Hide error message
    const errorDiv = document.getElementById("errorMessage");
    errorDiv.classList.add("d-none");
  });
}

function addTask() {
  const taskInput = document.getElementById("taskInput");
  const taskName = taskInput.value.trim();

  // Validation
  if (!validateTaskName(taskName)) {
    return;
  }

  const newTask = {
    id: Math.max(...tasks.map((t) => t.id), 0) + 1,
    name: taskName,
    priority: selectedPriority,
    status: "To Do",
    completed: false,
  };

  tasks.push(newTask);
  saveTasks();
  renderTasks();

  taskInput.value = "";
  const errorDiv = document.getElementById("errorMessage");
  errorDiv.classList.add("d-none");
  const modalElement = document.getElementById("addTaskModal");
  const modal = bootstrap.Modal.getInstance(modalElement);
  if (modal) {
    modal.hide();
  }
}

function validateTaskName(taskName) {
  if (taskName === "") {
    showModalError("Please enter a task name!");
    return false;
  }

  if (taskName.length > 100) {
    showModalError(
      "Task name cannot exceed 100 characters! Current: " + taskName.length,
    );
    return false;
  }

  return true;
}

function deleteTask(taskId) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter((t) => t.id !== taskId);
    saveTasks();
    renderTasks();
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function showModalError(message) {
  const errorDiv = document.getElementById("errorMessage");
  const errorText = document.getElementById("errorText");
  errorText.textContent = message;
  errorDiv.classList.remove("d-none");
}

function showAlert(message, type = "info") {
  const alertDiv = document.createElement("div");
  alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
  alertDiv.role = "alert";
  alertDiv.innerHTML = `
    ${message}
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;

  // Insert at top of container
  const container = document.querySelector(".card-body");
  container.insertBefore(alertDiv, container.firstChild);

  setTimeout(() => {
    alertDiv.remove();
  }, 3000);
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}
