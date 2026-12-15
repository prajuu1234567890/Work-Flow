
let tasks = JSON.parse(localStorage.getItem("myTasks")) || [];
let editTaskId = null;
let currentFilter = "all";

let completedChart = null;
let pendingChart = null;
let totalChart = null;

// Current Date
document.getElementById("currentDate").innerText =
    new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// Set today's date
document.getElementById("taskDate").value =
    new Date().toISOString().split("T")[0];

// Add / Update Task
document.getElementById("taskForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let taskName = document.getElementById("taskInput").value.trim();
    let taskDate = document.getElementById("taskDate").value;

    if (taskName === "" || taskDate === "") {
        alert("Please enter task details!");
        return;
    }

    if (editTaskId !== null) {

        let task = tasks.find(t => t.id === editTaskId);

        task.name = taskName;
        task.date = taskDate;

        editTaskId = null;

        document.getElementById("submitBtn").innerText = "+ Add Task";

    } else {

        let newTask = {
            id: Date.now(),
            name: taskName,
            date: taskDate,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.push(newTask);
    }

    saveTasks();
    displayTasks();
    updateDashboard();
    updateCharts();

    document.getElementById("taskForm").reset();

    document.getElementById("taskDate").value =
        new Date().toISOString().split("T")[0];
});

// Save Tasks
function saveTasks() {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
}

// Display Tasks
function displayTasks() {

    let taskList = document.getElementById("taskList");
    let searchValue = document.getElementById("searchInput").value.toLowerCase();

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {

        let matchesSearch = task.name.toLowerCase().includes(searchValue);

        let matchesFilter = true;

        if (currentFilter === "completed") {
            matchesFilter = task.completed;
        } else if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        }

        return matchesSearch && matchesFilter;
    });

    if (filteredTasks.length === 0) {
        taskList.innerHTML =
            '<p class="empty-message">No tasks found.</p>';
        return;
    }

    filteredTasks.forEach(task => {

        let taskItem = document.createElement("div");

        taskItem.className = task.completed
            ? "task-item completed"
            : "task-item";

        let taskInfo = document.createElement("div");
        taskInfo.className = "task-info";

        let taskDetails = document.createElement("div");

        let taskTitle = document.createElement("h3");
        taskTitle.textContent = task.name;

        let taskDate = document.createElement("p");
        taskDate.textContent = "Due Date: " + task.date;

        taskDetails.appendChild(taskTitle);
        taskDetails.appendChild(taskDate);

        taskInfo.appendChild(taskDetails);

        let actions = document.createElement("div");
        actions.className = "task-actions";

        let completeBtn = document.createElement("button");
        completeBtn.className = "complete-btn";
        completeBtn.textContent = task.completed ? "Undo" : "Complete";
        completeBtn.addEventListener("click", () => toggleTask(task.id));

        let editBtn = document.createElement("button");
        editBtn.className = "edit-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => editTask(task.id));

        let deleteBtn = document.createElement("button");
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteTask(task.id));

        actions.appendChild(completeBtn);
        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        taskItem.appendChild(taskInfo);
        taskItem.appendChild(actions);

        taskList.appendChild(taskItem);
    });
}

// Complete / Undo Task
function toggleTask(id) {

    let task = tasks.find(t => t.id === id);

    if (task) {
        task.completed = !task.completed;
    }

    saveTasks();
    displayTasks();
    updateDashboard();
    updateCharts();
}

// Edit Task
function editTask(id) {

    let task = tasks.find(t => t.id === id);

    if (!task) return;

    document.getElementById("taskInput").value = task.name;
    document.getElementById("taskDate").value = task.date;

    editTaskId = id;

    document.getElementById("submitBtn").innerText = "Update Task";

    document.getElementById("taskInput").focus();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete Task
function deleteTask(id) {

    if (confirm("Are you sure you want to delete this task?")) {

        tasks = tasks.filter(task => task.id !== id);

        if (editTaskId === id) {
            editTaskId = null;
            document.getElementById("taskForm").reset();
            document.getElementById("submitBtn").innerText = "+ Add Task";
        }

        saveTasks();
        displayTasks();
        updateDashboard();
        updateCharts();
    }
}

// Search Tasks
document.getElementById("searchInput").addEventListener("input", function() {
    displayTasks();
});

// Filter Tasks
document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        displayTasks();
    });
});

// Update Dashboard
function updateDashboard() {

    let total = tasks.length;
    let completed = tasks.filter(task => task.completed).length;
    let pending = total - completed;

    document.getElementById("totalTasks").innerText = total;
    document.getElementById("completedTasks").innerText = completed;
    document.getElementById("pendingTasks").innerText = pending;
}

// Update Graphs
function updateCharts() {

    let total = tasks.length;
    let completed = tasks.filter(task => task.completed).length;
    let pending = total - completed;

    // Completed Tasks Graph
    if (completedChart) {
        completedChart.destroy();
    }

    completedChart = new Chart(
        document.getElementById("completedChart"),
        {
            type: "bar",
            data: {
                labels: ["Completed"],
                datasets: [{
                    label: "Completed Tasks",
                    data: [completed],
                    backgroundColor: "#22c55e",
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );

    // Pending Tasks Graph
    if (pendingChart) {
        pendingChart.destroy();
    }

    pendingChart = new Chart(
        document.getElementById("pendingChart"),
        {
            type: "bar",
            data: {
                labels: ["Pending"],
                datasets: [{
                    label: "Pending Tasks",
                    data: [pending],
                    backgroundColor: "#f59e0b",
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
                    }
                }
            }
        }
    );

    // Total Tasks Graph
    if (totalChart) {
        totalChart.destroy();
    }

    totalChart = new Chart(
        document.getElementById("totalChart"),
        {
            type: "doughnut",
            data: {
                labels: ["Completed", "Pending"],
                datasets: [{
                    data: [completed, pending],
                    backgroundColor: ["#22c55e", "#f59e0b"],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: "bottom"
                    }
                }
            }
        }
    );
}
// Sidebar Active Menu
document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", function() {

        document.querySelectorAll(".nav-link").forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });

});
// Initial Load
displayTasks();
updateDashboard();
updateCharts();
