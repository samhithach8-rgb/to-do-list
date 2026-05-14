document.addEventListener('DOMContentLoaded', () => {
    // Check for theme in localStorage
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
    }

    // Only run dashboard logic if on dashboard page
    if (!document.querySelector('.dashboard-page')) return;

    // Elements
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const taskList = document.getElementById('taskList');
    const addTaskForm = document.getElementById('addTaskForm');
    const newTaskTitle = document.getElementById('newTaskTitle');
    const newTaskPriority = document.getElementById('newTaskPriority');
    const newTaskDate = document.getElementById('newTaskDate');
    const navItems = document.querySelectorAll('.nav-item');
    const currentFilterTitle = document.getElementById('currentFilterTitle');
    const taskCountBadge = document.getElementById('taskCountBadge');
    const emptyState = document.getElementById('emptyState');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const searchInput = document.getElementById('searchInput');
    const mobileLogout = document.getElementById('mobileLogout');

    let tasks = [];
    let currentFilter = 'all';

    // Mobile Logout
    if (mobileLogout) {
        mobileLogout.addEventListener('click', () => {
            window.location.href = '/logout';
        });
    }

    // Theme Toggle
    themeToggleBtn.addEventListener('click', () => {
        if (document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        }
    });

    // Fetch Tasks
    async function fetchTasks() {
        try {
            const response = await fetch('/api/tasks');
            if (response.ok) {
                tasks = await response.json();
                renderTasks();
            }
        } catch (error) {
            console.error('Error fetching tasks:', error);
        }
    }

    // Add Task
    addTaskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = newTaskTitle.value.trim();
        if (!title) return;

        const newTask = {
            title: title,
            priority: newTaskPriority.value,
            due_date: newTaskDate.value ? new Date(newTaskDate.value).toISOString() : null
        };

        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newTask)
            });

            if (response.ok) {
                const addedTask = await response.json();
                tasks.push(addedTask);
                newTaskTitle.value = '';
                newTaskDate.value = '';
                renderTasks();
            }
        } catch (error) {
            console.error('Error adding task:', error);
        }
    });

    // Toggle Task Status
    window.toggleTaskStatus = async (taskId, checked) => {
        const status = checked ? 'completed' : 'pending';
        // Optimistic update
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex > -1) {
            tasks[taskIndex].status = status;
            renderTasks(); // Re-render to update UI and progress bar immediately
        }

        try {
            await fetch(`/api/tasks/${taskId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
        } catch (error) {
            console.error('Error updating task:', error);
            // Revert on error could be implemented here
        }
    };

    // Toggle Important (Star)
    window.toggleImportant = async (taskId) => {
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex > -1) {
            // We use tags for "important"
            const currentTags = tasks[taskIndex].tags || '';
            const isImportant = currentTags.includes('important');
            let newTags = '';
            if (isImportant) {
                newTags = currentTags.replace('important', '').trim();
            } else {
                newTags = currentTags ? currentTags + ',important' : 'important';
            }
            
            tasks[taskIndex].tags = newTags;
            renderTasks();

            try {
                await fetch(`/api/tasks/${taskId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tags: newTags })
                });
            } catch (error) {
                console.error('Error updating task:', error);
            }
        }
    };

    // Delete Task
    window.deleteTask = async (taskId) => {
        if (!confirm('Are you sure you want to delete this task?')) return;
        
        const taskElement = document.getElementById(`task-${taskId}`);
        if(taskElement) {
            taskElement.style.opacity = '0';
            taskElement.style.transform = 'translateY(10px)';
        }

        setTimeout(async () => {
            tasks = tasks.filter(t => t.id !== taskId);
            renderTasks();
            try {
                await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' });
            } catch (error) {
                console.error('Error deleting task:', error);
            }
        }, 300);
    };

    // Filter Navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(n => n.classList.remove('active'));
            item.classList.add('active');
            currentFilter = item.getAttribute('data-filter');
            currentFilterTitle.textContent = item.textContent.trim();
            renderTasks();
        });
    });

    // Search
    searchInput.addEventListener('input', () => {
        renderTasks();
    });

    function getFilteredTasks() {
        let filtered = tasks;
        const query = searchInput.value.toLowerCase();

        if (query) {
            filtered = filtered.filter(t => t.title.toLowerCase().includes(query));
        }

        const todayStr = new Date().toISOString().split('T')[0];

        switch (currentFilter) {
            case 'pending':
                filtered = filtered.filter(t => t.status !== 'completed');
                break;
            case 'completed':
                filtered = filtered.filter(t => t.status === 'completed');
                break;
            case 'important':
                filtered = filtered.filter(t => t.tags && t.tags.includes('important'));
                break;
            case 'today':
                filtered = filtered.filter(t => {
                    if (!t.due_date) return false;
                    const taskDate = t.due_date.split('T')[0];
                    return taskDate === todayStr;
                });
                break;
            case 'all':
            default:
                break;
        }
        return filtered;
    }

    function renderTasks() {
        const filteredTasks = getFilteredTasks();
        taskList.innerHTML = '';
        taskCountBadge.textContent = filteredTasks.length;

        if (filteredTasks.length === 0) {
            emptyState.style.display = 'block';
        } else {
            emptyState.style.display = 'none';
            filteredTasks.forEach(task => {
                const isCompleted = task.status === 'completed';
                const isImportant = task.tags && task.tags.includes('important');
                const dueDateDisplay = task.due_date ? new Date(task.due_date).toLocaleDateString() : '';
                
                const taskCard = document.createElement('div');
                taskCard.className = `task-card ${isCompleted ? 'completed' : ''}`;
                taskCard.id = `task-${task.id}`;
                taskCard.draggable = true; // Basic drag setup

                taskCard.innerHTML = `
                    <div class="task-main">
                        <input type="checkbox" class="task-checkbox" ${isCompleted ? 'checked' : ''} 
                            onchange="toggleTaskStatus(${task.id}, this.checked)">
                        <div class="task-content">
                            <span class="task-title">${escapeHTML(task.title)}</span>
                            <div class="task-meta">
                                <span class="badge priority-${task.priority}">${task.priority}</span>
                                ${dueDateDisplay ? `<span><i class="fa-regular fa-calendar"></i> ${dueDateDisplay}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="task-actions">
                        <button class="action-btn star ${isImportant ? 'active' : ''}" onclick="toggleImportant(${task.id})">
                            <i class="${isImportant ? 'fa-solid' : 'fa-regular'} fa-star"></i>
                        </button>
                        <button class="action-btn delete" onclick="deleteTask(${task.id})">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                `;
                taskList.appendChild(taskCard);
            });
        }

        updateProgress();
    }

    function updateProgress() {
        const todayStr = new Date().toISOString().split('T')[0];
        // Calculate progress for today's tasks or all tasks if simple
        // Let's do overall progress for simplicity and better UX
        const total = tasks.length;
        const completed = tasks.filter(t => t.status === 'completed').length;
        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${completed}/${total} Tasks Completed (${percentage}%)`;
    }

    // Helper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Initial Fetch
    fetchTasks();
    
    // Dismiss flash messages after 3s
    setTimeout(() => {
        const flashes = document.querySelectorAll('.flash-message');
        flashes.forEach(f => {
            f.style.opacity = '0';
            setTimeout(() => f.remove(), 300);
        });
    }, 3000);
});
