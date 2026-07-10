import { useEffect, useState } from "react";
import {
  createTask,
  deleteTask,
  listTasks,
  toggleTask,
  updateTask,
} from "./api";
import "./App.css";

function TaskItem({ task, onChanged, onError }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [busy, setBusy] = useState(false);

  const run = async (fn) => {
    setBusy(true);
    try {
      await fn();
      await onChanged();
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(() => updateTask(task.id, { title: title.trim(), description }));
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="task editing">
        <form onSubmit={saveEdit}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label="Task title"
            name="title"
            autoComplete="off"
            placeholder="Title"
            required
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            aria-label="Task description"
            name="description"
            placeholder="Description (optional)"
            rows={2}
          />
          <div className="actions">
            <button type="submit" disabled={busy}>Save</button>
            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task ${task.completed ? "done" : ""}`}>
      <label className="check">
        <input
          type="checkbox"
          checked={task.completed}
          disabled={busy}
          onChange={() => run(() => toggleTask(task.id))}
        />
        <span>
          <strong>{task.title}</strong>
          {task.description && <small>{task.description}</small>}
          <time dateTime={task.created_at}>
            {new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(
              new Date(task.created_at)
            )}
          </time>
        </span>
      </label>
      <div className="actions">
        <button onClick={() => { setTitle(task.title); setDescription(task.description); setEditing(true); }}>
          Edit
        </button>
        <button
          className="danger"
          disabled={busy}
          onClick={() => {
            if (window.confirm(`Delete "${task.title}"?`)) {
              run(() => deleteTask(task.id));
            }
          }}
        >
          Delete
        </button>
      </div>
    </li>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const refresh = async () => {
    setError("");
    setTasks(await listTasks());
  };

  useEffect(() => {
    refresh()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      await createTask({ title: title.trim(), description });
      setTitle("");
      setDescription("");
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <main>
      <header>
        <p className="overline">Yahshua</p>
        <h1>Task Manager</h1>
        {!loading && tasks.length > 0 && (
          <p className="tally" aria-live="polite">
            {tasks.filter((t) => !t.completed).length} open · {tasks.length} total
          </p>
        )}
      </header>

      <form className="new-task" onSubmit={handleCreate}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Task title"
          name="title"
          autoComplete="off"
          placeholder="What needs doing?"
          required
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-label="Task description"
          name="description"
          placeholder="Description (optional)"
          rows={2}
        />
        <button type="submit" disabled={creating}>
          {creating ? "Adding…" : "Add task"}
        </button>
      </form>

      {error && (
        <p className="error" role="alert">
          {error} <button onClick={() => refresh().catch((err) => setError(err.message))}>Retry</button>
        </p>
      )}

      {loading ? (
        <p className="muted">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="muted">No tasks yet. Add one above.</p>
      ) : (
        <ul className="tasks">
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} onChanged={refresh} onError={setError} />
          ))}
        </ul>
      )}
    </main>
  );
}
