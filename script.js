const STORAGE_KEY = "kanbanTasks";
const API_URL = "https://jsonplaceholder.typicode.com/todos?_limit=5";

// Read saved tasks. Fall back to an empty array if there is nothing usable.
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not load tasks:", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// The array is the only source of truth. Change it, save it, then render().
let tasks = loadTasks();

// These match the column ids in index.html
const statuses = ["todo", "in-progress", "done"];

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const prioritySelect = document.querySelector("#priority-select");
const board = document.querySelector(".board");
const searchInput = document.querySelector("#search-input");
const filterSelect = document.querySelector("#filter-select");
const importButton = document.querySelector("#import-button");
const clearButton = document.querySelector("#clear-button");
const message = document.querySelector("#message");
const dueInput = document.querySelector("#due-input");
const progress = document.querySelector("#progress");
const progressText = document.querySelector("#progress-text");

function createButton(label, action, description) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.setAttribute("aria-label", description);
  return button;
}

// Today's date as YYYY-MM-DD in local time
function today() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function createCard(task) {
  const card = document.createElement("li");
  card.className = "task-card";
  card.dataset.id = task.id;
  card.draggable = true;

  const title = document.createElement("h3");
  title.className = "task-title";
  title.textContent = task.title; // textContent keeps typed HTML harmless

  const priority = document.createElement("span");
  priority.className = "priority priority-" + task.priority;
  priority.textContent = task.priority.toUpperCase();

  const actions = document.createElement("div");
  actions.className = "task-actions";

  if (task.status !== "todo") {
    actions.append(createButton("←", "left", "Move left"));
  }
  if (task.status !== "done") {
    actions.append(createButton("→", "right", "Move right"));
  }
  actions.append(createButton("Edit", "edit", "Edit task title"));
  actions.append(createButton("Delete", "delete", "Delete task"));

  card.append(title, priority);

  if (task.due) {
    const overdue = task.status !== "done" && task.due < today();
    const due = document.createElement("p");
    due.className = "due-date";
    due.textContent = (overdue ? "Overdue: " : "Due: ") + task.due;
    card.classList.toggle("overdue", overdue);
    card.append(due);
  }

  card.append(actions);
  return card;
}

function render() {
  // Search and filter only change what is shown, never the saved data
  const query = searchInput.value.trim().toLowerCase();
  const level = filterSelect.value;
  const visible = tasks.filter(task =>
    task.title.toLowerCase().includes(query) &&
    (level === "all" || task.priority === level)
  );

  const done = tasks.filter(task => task.status === "done").length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  progress.value = percent;
  progressText.textContent = percent + "%";

  statuses.forEach(function (status) {
    const column = document.getElementById(status);
    const list = column.querySelector(".task-list");
    const columnTasks = visible.filter(task => task.status === status);

    list.innerHTML = "";
    columnTasks.forEach(task => list.append(createCard(task)));
    column.querySelector(".task-count").textContent = "(" + columnTasks.length + ")";
  });
}

// Add a task
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = input.value.trim();
  if (title === "") {
    alert("Please type a task title.");
    return;
  }

  tasks.push({ id: Date.now(), title: title, priority: prioritySelect.value, status: "todo", due: dueInput.value });
  input.value = "";
  dueInput.value = "";
  saveTasks();
  render();
});

// One listener for every card button (event delegation)
board.addEventListener("click", function (event) {
  const action = event.target.dataset.action;
  if (!action) return;

  const id = Number(event.target.closest(".task-card").dataset.id);
  const task = tasks.find(item => item.id === id);

  if (action === "edit") {
    editTask(task);
  } else if (action === "delete") {
    if (!confirm('Delete "' + task.title + '"?')) return;
    tasks = tasks.filter(item => item.id !== id);
    saveTasks();
    render();
    input.focus();
    return;
  } else {
    const step = action === "right" ? 1 : -1;
    task.status = statuses[statuses.indexOf(task.status) + step];
    saveTasks();
    render();
  }

  // render() rebuilds the cards, so put keyboard focus back
  const card = board.querySelector('[data-id="' + id + '"]');
  if (card) {
    const sameButton = card.querySelector('[data-action="' + action + '"]');
    (sameButton || card.querySelector("button")).focus();
  }
});

function editTask(task) {
  const newTitle = prompt("Edit task title:", task.title);
  if (newTitle !== null && newTitle.trim() !== "") {
    task.title = newTitle.trim();
    saveTasks();
    render();
  }
}

// Stretch goal: double-click a title to edit it
board.addEventListener("dblclick", function (event) {
  if (!event.target.classList.contains("task-title")) return;

  const id = Number(event.target.closest(".task-card").dataset.id);
  const task = tasks.find(item => item.id === id);
  editTask(task);
});

// Drag and drop
board.addEventListener("dragstart", function (event) {
  const card = event.target.closest(".task-card");
  if (card) event.dataTransfer.setData("text/plain", card.dataset.id);
});

document.querySelectorAll(".column").forEach(function (column) {
  column.addEventListener("dragover", function (event) {
    event.preventDefault(); // allows the drop
    column.classList.add("drag-over");
  });

  column.addEventListener("dragleave", function (event) {
    // Ignore moves between elements inside the same column
    if (!column.contains(event.relatedTarget)) column.classList.remove("drag-over");
  });

  column.addEventListener("drop", function (event) {
    event.preventDefault();
    column.classList.remove("drag-over");
    const id = Number(event.dataTransfer.getData("text/plain"));
    const task = tasks.find(item => item.id === id);
    if (!task) return;
    task.status = column.id;
    saveTasks();
    render();
  });
});

searchInput.addEventListener("input", render);
filterSelect.addEventListener("change", render);

importButton.addEventListener("click", async function () {
  importButton.disabled = true;
  message.textContent = "Importing...";

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("HTTP " + response.status);
    const items = await response.json();

    const imported = items.map((item, index) => ({
      id: Date.now() + index,
      title: item.title,
      priority: "medium",
      status: item.completed ? "done" : "todo"
    }));

    tasks.push(...imported);
    saveTasks();
    render();
    message.textContent = "Imported " + imported.length + " tasks.";
  } catch (error) {
    console.error(error);
    message.textContent = "Couldn't import tasks. Check your internet connection and try again.";
  } finally {
    importButton.disabled = false;
  }
});

clearButton.addEventListener("click", function () {
  if (!confirm("Delete all tasks?")) return;
  tasks = [];
  saveTasks();
  message.textContent = "";
  render();
});

render();