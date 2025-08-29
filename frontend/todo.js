const email = localStorage.getItem("USER");

function getKey(){ return `TASKS:${email}`; }
function readTasks(){
    const raw = localStorage.getItem(getKey());
    return raw ? JSON.parse(raw) : [];
}
function writeTasks(tasks){
    localStorage.setItem(getKey(), JSON.stringify(tasks));
}

function addTask() {
    const input = document.getElementById("taskInput");
    const taskText = input.value.trim();
    const dueDate = document.getElementById("dueDate").value;
    const priority = document.getElementById("priority").value;
    if (taskText === "") return;

    const tasks = readTasks();
    const task = { id: crypto.randomUUID(), task: taskText, dueDate, priority, isCompleted: false };
    tasks.push(task);
    writeTasks(tasks);
    renderTask(task);

    input.value = "";
    document.getElementById("dueDate").value = "";
    document.getElementById("priority").value = "low";
}

function renderTask(task) {
    const li = document.createElement("li");
    li.setAttribute("data-id", task.id);

    const leftSection = document.createElement("div");
    leftSection.className = "left-section";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.isCompleted;
    checkbox.onchange = () => toggleTask(task.id, checkbox);

    const span = document.createElement("span");
    span.textContent = `${task.task} (${task.priority}) ${task.dueDate ? '- Due: ' + task.dueDate : ''}`;
    span.className = "task-text";
    if (task.isCompleted) li.classList.add("done");

    leftSection.appendChild(checkbox);
    leftSection.appendChild(span);

    const removeBtn = document.createElement("button");
    removeBtn.textContent = "X";
    removeBtn.onclick = () => deleteTask(task.id, li);

    li.appendChild(leftSection);
    li.appendChild(removeBtn);
    document.getElementById("taskList").appendChild(li);
}

function toggleTask(id, checkbox) {
    const tasks = readTasks();
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    task.isCompleted = !task.isCompleted;
    writeTasks(tasks);
    checkbox.parentElement.parentElement.classList.toggle("done", task.isCompleted);
}

function deleteTask(id, li) {
    const tasks = readTasks().filter(t => t.id !== id);
    writeTasks(tasks);
    li.remove();
}

function loadTasks() {
    readTasks().forEach(renderTask);
}

function searchTasks() {
    const query = document.getElementById("search").value.toLowerCase();
    document.querySelectorAll("#taskList li").forEach(task => {
        const text = task.textContent.toLowerCase();
        task.style.display = text.includes(query) ? "flex" : "none";
    });
}

window.onload = loadTasks;