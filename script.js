// The array is the only source of truth. Change it, then call render().
let tasks = [
  { id: 1, title: "Revise Flexbox", priority: "high", status: "todo" },
  { id: 2, title: "Clean up Downloads folder", priority: "low", status: "todo" },
  { id: 3, title: "Record the demo video", priority: "medium", status: "in-progress" },
  { id: 4, title: "Figure out git init", priority: "low", status: "done" }
];

// These match the column ids in index.html
const statuses = ["todo", "in-progress", "done"];

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const prioritySelect = document.querySelector("#priority-select");
const board = document.querySelector(".board");

function createButton(label, action, description) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.setAttribute("aria-label", description);
  return button;
}

function createCard(task) {
  const card = document.createElement("li");
  card.className = "task-card";
  card.dataset.id = task.id;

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
  actions.append(createButton("Delete", "delete", "Delete task"));

  card.append(title, priority, actions);
  return card;
}

function render() {
  statuses.forEach(function (status) {
    const column = document.getElementById(status);
    const list = column.querySelector(".task-list");
    const columnTasks = tasks.filter(task => task.status === status);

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

  tasks.push({ id: Date.now(), title: title, priority: prioritySelect.value, status: "todo" });
  input.value = "";
  render();
});

// One listener for every card button (event delegation)
board.addEventListener("click", function (event) {
  const action = event.target.dataset.action;
  if (!action) return;

  const id = Number(event.target.closest(".task-card").dataset.id);
  const task = tasks.find(item => item.id === id);

  if (action === "delete") {
    if (!confirm('Delete "' + task.title + '"?')) return;
    tasks = tasks.filter(item => item.id !== id);
  } else {
    const step = action === "right" ? 1 : -1;
    task.status = statuses[statuses.indexOf(task.status) + step];
  }

  render();
});

// Stretch goal: double-click a title to edit it
board.addEventListener("dblclick", function (event) {
  if (!event.target.classList.contains("task-title")) return;

  const id = Number(event.target.closest(".task-card").dataset.id);
  const task = tasks.find(item => item.id === id);
  const newTitle = prompt("Edit task title:", task.title);

  if (newTitle !== null && newTitle.trim() !== "") {
    task.title = newTitle.trim();
    render();
  }
});

render();