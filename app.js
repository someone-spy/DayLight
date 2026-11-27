const STORAGE_KEY = "daylight-tasks-v1";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const taskCount = document.querySelector("#task-count");

function readTasks() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEY);
    const tasks = savedTasks ? JSON.parse(savedTasks) : [];
    return Array.isArray(tasks)
      ? tasks.filter(
          (task) =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean",
        )
      : [];
  } catch (error) {
    console.error("Could not load saved tasks.", error);
    return [];
  }
}

let tasks = readTasks();

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Could not save tasks.", error);
    window.alert("Your changes could not be saved on this device.");
  }
}

function renderTasks() {
  taskList.replaceChildren();

  for (const task of tasks) {
    const row = document.createElement("li");
    row.className = `task-row${task.completed ? " is-complete" : ""}`;

    const label = document.createElement("div");
    label.className = "task-label";

    const toggle = document.createElement("button");
    toggle.className = "task-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", `${task.completed ? "Mark" : "Complete"}: ${task.text}`);
    toggle.setAttribute("aria-pressed", String(task.completed));
    toggle.textContent = task.completed ? "✓" : "";
    toggle.addEventListener("click", () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    label.append(toggle, text);

    const remove = document.createElement("button");
    remove.className = "delete-task";
    remove.type = "button";
    remove.setAttribute("aria-label", `Delete: ${task.text}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => {
      tasks = tasks.filter((item) => item.id !== task.id);
      saveTasks();
      renderTasks();
    });

    row.append(label, remove);
    taskList.append(row);
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${remaining} left`;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({ id: crypto.randomUUID(), text, completed: false });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(
  undefined,
  { weekday: "short", month: "short", day: "numeric" },
).format(new Date());

renderTasks();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((error) => {
      console.error("Could not enable offline support.", error);
    });
  });
}
