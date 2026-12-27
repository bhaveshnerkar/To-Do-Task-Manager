

    // Get HTML elements
    const taskForm = document.getElementById("taskForm");
    const taskInput = document.getElementById("taskInput");
    const dueDate = document.getElementById("dueDate");
    const priority = document.getElementById("priority");
    const taskList = document.getElementById("taskList");
    const searchInput = document.getElementById("searchInput");

    // Store tasks
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

    let currentFilter = "all";
    let editingId = null;

    // Save tasks to Local Storage
    function saveTasks() {
        localStorage.setItem("tasks", JSON.stringify(tasks));
    }

    // Update dashboard
    function updateStats() {

        const total = tasks.length;

        const completed = tasks.filter(
            task => task.completed
        ).length;

        const pending = total - completed;

        document.getElementById("totalTasks").textContent = total;
        document.getElementById("pendingTasks").textContent = pending;
        document.getElementById("completedTasks").textContent = completed;
    }

    // Add or edit task
    taskForm.addEventListener("submit", function(event) {

        event.preventDefault();
                


        const title = taskInput.value.trim();

        if (!title) return;

        if (editingId !== null) {

            const task = tasks.find(
                task => task.id === editingId
            );

            task.title = title;
            task.date = dueDate.value;
            task.priority = priority.value;

            editingId = null;

            document.getElementById("formTitle").textContent = "Add New Task";
            document.getElementById("submitButton").textContent = "Add Task";

        } else {

            const newTask = {
                id: Date.now(),
                title: title,
                date: dueDate.value,
                priority: priority.value,
                completed: false
            };

            tasks.push(newTask);
        }

        saveTasks();
        taskForm.reset();
        renderTasks();

    });

    // Render tasks
    function renderTasks() {

        taskList.innerHTML = "";

        let filteredTasks = tasks.filter(task => {

            const matchesFilter =
                currentFilter === "all" ||
                (currentFilter === "pending" && !task.completed) ||
                (currentFilter === "completed" && task.completed);

            const matchesSearch = task.title.toLowerCase()
                .includes(searchInput.value.toLowerCase());

            return matchesFilter && matchesSearch;
        });

        if (filteredTasks.length === 0) {

            taskList.innerHTML =
                '<div class="empty">No tasks found. Add a new task!</div>';

        }

        filteredTasks.forEach(task => {

            const taskElement = document.createElement("div");

            taskElement.className = "task";

            if (task.completed) {
                taskElement.classList.add("completed");
            }

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;
            checkbox.style.width = "18px";

            checkbox.addEventListener("change", () => {
                toggleTask(task.id);
            });

            const info = document.createElement("div");
            info.className = "task-info";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const details = document.createElement("p");
            details.textContent = task.date
                ? "Due: " + task.date
                : "No due date";

            info.append(title, details);

            const badge = document.createElement("span");
            badge.className = "priority " + task.priority;
            badge.textContent = task.priority.toUpperCase();

            const actions = document.createElement("div");
            actions.className = "actions";

            const editButton = document.createElement("button");
            editButton.className = "edit";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editTask(task.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            actions.append(editButton, deleteButton);

            taskElement.append(
                checkbox,
                info,
                badge,
                actions
            );

            taskList.appendChild(taskElement);

        });

        updateStats();
    }

    // Complete or uncomplete task
    function toggleTask(id) {

        tasks = tasks.map(task => {

            if (task.id === id) {
                return {
                    ...task,
                    completed: !task.completed
                };
            }

            return task;

        });

        saveTasks();
        renderTasks();
    }

    // Delete task
    function deleteTask(id) {

        tasks = tasks.filter(task => task.id !== id);

        saveTasks();
        renderTasks();
    }

    // Edit task
    function editTask(id) {

        const task = tasks.find(task => task.id === id);

        taskInput.value = task.title;
        dueDate.value = task.date;
        priority.value = task.priority;

        editingId = id;

        document.getElementById("formTitle").textContent = "Edit Task";
        document.getElementById("submitButton").textContent = "Update Task";

        taskInput.focus();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // Filter buttons
    document.querySelectorAll(".filters button").forEach(button => {

        button.addEventListener("click", function() {

            document.querySelectorAll(".filters button").forEach(btn => {
                btn.classList.remove("active");
            });

            this.classList.add("active");

            currentFilter = this.dataset.filter;

            renderTasks();

        });

    });

    // Search tasks
    searchInput.addEventListener("input", renderTasks);

    // Initial rendering
    renderTasks();

