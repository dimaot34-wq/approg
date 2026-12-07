// public/main.js — клієнтська логіка Fetch API та відображення сповіщень Notyf (ПЗ №6)

const notyf = new Notyf({
  duration: 3500,
  position: { x: 'right', y: 'top' },
  dismissible: true
});

const form = document.getElementById('add-task-form');
const titleInput = document.getElementById('task-title');
const taskList = document.getElementById('task-list');
const taskCounter = document.getElementById('task-counter');

function updateCounter() {
  const count = taskList.querySelectorAll('li.task-item').length;
  taskCounter.textContent = `Усього задач: ${count}`;
}

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = task.completed ? 'task-item completed' : 'task-item';
  li.dataset.id = task.id;
  li.innerHTML = `
    <span class="task-title ${task.completed ? 'done' : ''}">#${task.id}. ${task.title}</span>
    <div class="actions">
      <span class="badge ${task.completed ? 'badge-done' : 'badge-pending'}">
        ${task.completed ? 'Виконано' : 'У процесі'}
      </span>
      <button class="btn-sm toggle-btn" type="button" data-id="${task.id}">Статус</button>
      <button class="btn-sm btn-del delete-btn" type="button" data-id="${task.id}">Видалити</button>
    </div>
  `;
  return li;
}

// Відправка форми через Fetch API (POST /api/tasks)
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const title = titleInput.value;

  try {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });

    const data = await response.json();

    if (response.status === 201 || response.status === 200) {
      notyf.success(data.message || 'Задачу успішно створено!');
      taskList.appendChild(createTaskElement(data.task));
      titleInput.value = '';
      updateCounter();
    } else if (response.status === 400 || response.status === 404) {
      notyf.error(data.message || 'Помилка валідації даних!');
    } else {
      notyf.error('Непередбачена помилка сервера.');
    }
  } catch (err) {
    notyf.error('Помилка з\'єднання із сервером.');
  }
});

// Делегування подій для оновлення статусу (PUT) та видалення (DELETE)
taskList.addEventListener('click', async (event) => {
  const target = event.target;
  const id = target.dataset.id;
  if (!id) return;

  if (target.classList.contains('toggle-btn')) {
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: 'PUT' });
      const data = await response.json();

      if (response.status === 200) {
        notyf.success(data.message);
        const li = target.closest('li.task-item');
        li.replaceWith(createTaskElement(data.task));
      } else {
        notyf.error(data.message || 'Не вдалося оновити задачу.');
      }
    } catch {
      notyf.error('Помилка з\'єднання із сервером.');
    }
  }

  if (target.classList.contains('delete-btn')) {
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      const data = await response.json();

      if (response.status === 200) {
        notyf.success(data.message);
        target.closest('li.task-item').remove();
        updateCounter();
      } else {
        notyf.error(data.message || 'Не вдалося видалити задачу.');
      }
    } catch {
      notyf.error('Помилка з\'єднання із сервером.');
    }
  }
});
