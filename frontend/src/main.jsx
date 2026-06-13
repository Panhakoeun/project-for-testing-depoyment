import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const emptyForm = {
  title: '',
  description: '',
};

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = body.message || 'Something went wrong. Please try again.';
    const errors = body.errors ? Object.values(body.errors).flat() : [];
    throw new Error([message, ...errors].join(' '));
  }

  return body;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingTask, setEditingTask] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const completedLabel = useMemo(() => {
    return `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  }, [tasks.length]);

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setIsLoading(true);
    setError('');

    try {
      const result = await apiRequest('/tasks');
      setTasks(result.data || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function startEdit(task) {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
    });
    setMessage('');
    setError('');
  }

  function cancelEdit() {
    setEditingTask(null);
    setForm(emptyForm);
    setError('');
  }

  async function saveTask(event) {
    event.preventDefault();
    setIsSaving(true);
    setError('');
    setMessage('');

    const path = editingTask ? `/tasks/${editingTask.id}` : '/tasks';
    const method = editingTask ? 'PUT' : 'POST';

    try {
      const result = await apiRequest(path, {
        method,
        body: JSON.stringify(form),
      });

      setTasks((current) => {
        if (!editingTask) {
          return [result.data, ...current];
        }

        return current.map((task) => (task.id === result.data.id ? result.data : task));
      });

      setMessage(result.message);
      setEditingTask(null);
      setForm(emptyForm);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteTask(taskId) {
    setError('');
    setMessage('');

    try {
      const result = await apiRequest(`/tasks/${taskId}`, {
        method: 'DELETE',
      });
      setTasks((current) => current.filter((task) => task.id !== taskId));
      setMessage(result.message);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="app-shell">
      <section className="workspace">
        <div className="task-list-panel">
          <div className="toolbar">
            <div>
              <p className="eyebrow">MySQL backed API</p>
              <h1>Task Manager</h1>
            </div>
            <span className="counter">{completedLabel}</span>
          </div>

          {message && <div className="notice success">{message}</div>}
          {error && <div className="notice error">{error}</div>}

          <div className="task-list" aria-live="polite">
            {isLoading && <p className="empty-state">Loading tasks...</p>}

            {!isLoading && tasks.length === 0 && (
              <p className="empty-state">No tasks yet. Create your first task on the right.</p>
            )}

            {!isLoading &&
              tasks.map((task) => (
                <article className="task-row" key={task.id}>
                  <div>
                    <h2>{task.title}</h2>
                    <p>{task.description}</p>
                  </div>
                  <div className="actions">
                    <button className="icon-button" type="button" onClick={() => startEdit(task)} title="Edit task">
                      Edit
                    </button>
                    <button
                      className="icon-button danger"
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      title="Delete task"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </div>

        <form className="task-form-panel" onSubmit={saveTask}>
          <div>
            <p className="eyebrow">{editingTask ? 'Update task' : 'New task'}</p>
            <h2>{editingTask ? 'Edit Task' : 'Create Task'}</h2>
          </div>

          <label>
            <span>Title</span>
            <input
              name="title"
              value={form.title}
              onChange={updateField}
              placeholder="Prepare Laravel API"
              required
              maxLength="255"
            />
          </label>

          <label>
            <span>Description</span>
            <textarea
              name="description"
              value={form.description}
              onChange={updateField}
              placeholder="Describe the task clearly."
              required
              rows="7"
            />
          </label>

          <div className="form-actions">
            {editingTask && (
              <button className="secondary" type="button" onClick={cancelEdit}>
                Cancel
              </button>
            )}
            <button className="primary" type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : editingTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
