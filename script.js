let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskStats = document.getElementById('taskStats');
const filterButtons = document.querySelectorAll('.filter-btn');

// Add task
function addTask() {
    const taskText = taskInput.value.trim();

    if (taskText === '') {
        alert('Please enter a task!');
        return;
    }

    const task = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    tasks.push(task);
    saveTasks();
    taskInput.value = '';
    renderTasks();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
}

// Toggle task completion
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
    );

    saveTasks();
    renderTasks();
}

// Save to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Filter tasks
function getFilteredTasks() {
    if (currentFilter === 'active') {
        return tasks.filter(task => !task.completed);
    }
    if (currentFilter === 'completed') {
        return tasks.filter(task => task.completed);
    }
    return tasks;
}

// Render tasks
function renderTasks() {
    const filteredTasks = getFilteredTasks();

    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<div class="empty-state">No tasks yet. Add one above!</div>';
    } else {
        taskList.innerHTML = filteredTasks.map(task => `
      <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <input
          type="checkbox"
          class="task-checkbox"
          ${task.completed ? 'checked' : ''}
        />
        <span class="task-text"></span>
        <button class="delete-btn">Delete</button>
      </li>
    `).join('');

        // Fill text safely (avoids HTML injection)
        filteredTasks.forEach(task => {
            const li = taskList.querySelector(`li[data-id="${task.id}"]`);
            li.querySelector('.task-text').textContent = task.text;
        });
    }

    updateStats();
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const active = total - completed;
    taskStats.textContent = `${total} total • ${active} active • ${completed} completed`;
}

// Event listeners
addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// Event delegation for checkbox + delete button
taskList.addEventListener('click', (e) => {
    const li = e.target.closest('li.task-item');
    if (!li) return;

    const id = Number(li.dataset.id);

    if (e.target.classList.contains('delete-btn')) {
        deleteTask(id);
    }
});

taskList.addEventListener('change', (e) => {
    const li = e.target.closest('li.task-item');
    if (!li) return;

    const id = Number(li.dataset.id);

    if (e.target.classList.contains('task-checkbox')) {
        toggleTask(id);
    }
});

// Initial render
renderTasks();
