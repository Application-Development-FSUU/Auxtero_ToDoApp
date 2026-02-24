// DOM Elements
const taskInput = document.getElementById('taskInput');
const descriptionInput = document.getElementById('descriptionInput');
const deadlineInput = document.getElementById('deadlineInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');

// Initialize tasks array from localStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

// Initialize the app
function init() {
    renderTasks();
    updateStats();
    addEventListeners();
}

// Add event listeners
function addEventListeners() {
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            addTask();
        }
    });
    descriptionInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            addTask();
        }
    });
}

// Add a new task
function addTask() {
    const taskText = taskInput.value.trim();
    const description = descriptionInput.value.trim();
    const deadline = deadlineInput.value;
    
    // Validate input
    if (taskText === '') {
        taskInput.focus();
        return;
    }

    // Create task object
    const task = {
        id: Date.now(),
        text: taskText,
        description: description,
        deadline: deadline,
        completed: false
    };

    // Add to tasks array
    tasks.push(task);
    
    // Save to localStorage
    saveTasks();
    
    // Clear inputs
    taskInput.value = '';
    descriptionInput.value = '';
    deadlineInput.value = '';
    taskInput.focus();
    
    // Update UI
    renderTasks();
    updateStats();
}

// Delete a task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(task => task.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
    }
}

// Render all tasks
function renderTasks() {
    taskList.innerHTML = '';
    
    if (tasks.length === 0) {
        emptyState.classList.add('show');
        return;
    }
    
    emptyState.classList.remove('show');
    
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        const descriptionHTML = task.description 
            ? `<div class="task-description">${escapeHtml(task.description)}</div>` 
            : '';
        
        const deadlineHTML = task.deadline 
            ? `<div class="task-deadline ${getDeadlineClass(task.deadline)}" title="${task.deadline}">📅 ${formatDate(task.deadline)}</div>` 
            : '';
        
        const metaHTML = descriptionHTML || deadlineHTML
            ? `<div class="task-meta">${descriptionHTML}${deadlineHTML}</div>`
            : '';
        
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            >
            <div class="task-content">
                <span class="task-text">${escapeHtml(task.text)}</span>
                ${metaHTML}
            </div>
            <div class="task-actions">
                <button class="delete-btn" onclick="deleteTask(${task.id})" title="Delete task">×</button>
            </div>
        `;
        
        taskList.appendChild(li);
    });
}

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    
    totalTasksEl.textContent = `Total: ${total}`;
    completedTasksEl.textContent = `Completed: ${completed}`;
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Format date to readable format
function formatDate(dateString) {
    if (!dateString) return '';
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', options);
}

// Determine deadline status class
function getDeadlineClass(deadlineString) {
    if (!deadlineString) return '';
    
    const deadline = new Date(deadlineString + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const timeDiff = deadline - today;
    const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) {
        return 'overdue';
    } else if (daysDiff <= 3) {
        return 'due-soon';
    }
    return '';
}

// Initialize the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);
