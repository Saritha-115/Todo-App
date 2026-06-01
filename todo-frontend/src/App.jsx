import { useState, useEffect } from "react";
import {
  getTodos,
  addTodo,
  updateTodo,
  deleteTodo,
} from "./services/todoService";
import "./App.css";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getTodos();
      setTodos(data);
      setConnected(true);
    } catch {
      setError("Cannot reach the API. Is Spring Boot running on :8080?");
      setConnected(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleAdd() {
    const title = input.trim();
    if (!title) return;
    setAdding(true);
    setError(null);
    try {
      const { data } = await addTodo({ title, completed: false });
      setTodos((prev) => [data, ...prev]);
      setInput("");
    } catch {
      setError("Failed to add todo. Check your API connection.");
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(todo) {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === todo.id ? { ...t, completed: !t.completed } : t,
      ),
    );
    try {
      const { data } = await updateTodo(todo.id, {
        ...todo,
        completed: !todo.completed,
      });
      setTodos((prev) => prev.map((t) => (t.id === data.id ? data : t)));
    } catch {
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? todo : t)));
      setError("Failed to update todo.");
    }
  }

  async function handleDelete(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      await deleteTodo(id);
    } catch {
      setError("Failed to delete todo.");
      loadTodos();
    }
  }

  const completed = todos.filter((t) => t.completed).length;
  const dotClass = loading ? "loading" : connected ? "connected" : "error";
  const statusLabel = loading
    ? "Connecting..."
    : connected
      ? "API connected · localhost:8080"
      : "API unreachable";

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">
          my <em>todos</em>
        </h1>
        <p className="subtitle">React → Spring Boot → PostgreSQL</p>
      </header>

      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button className="error-dismiss" onClick={() => setError(null)}>
            ✕
          </button>
        </div>
      )}

      <div className="input-row">
        <input
          className="input"
          placeholder="What needs doing?"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
        />
        <button
          className="add-btn"
          onClick={handleAdd}
          disabled={adding || !input.trim()}
        >
          {adding ? "Adding…" : "+ Add"}
        </button>
      </div>

      <div className="status-bar">
        <span className={`status-dot ${dotClass}`} />
        <span>{statusLabel}</span>
      </div>

      {loading ? (
        <div className="empty">Loading todos…</div>
      ) : todos.length === 0 ? (
        <div className="empty">No todos yet — add one above</div>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <button
                className={`check-btn ${todo.completed ? "done" : ""}`}
                onClick={() => handleToggle(todo)}
                aria-label={
                  todo.completed ? "Mark incomplete" : "Mark complete"
                }
              >
                {todo.completed && "✓"}
              </button>
              <span className={`todo-title ${todo.completed ? "done" : ""}`}>
                {todo.title}
              </span>
              <span className="todo-id">#{todo.id}</span>
              <button
                className="delete-btn"
                onClick={() => handleDelete(todo.id)}
                aria-label="Delete todo"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer className="footer">
        <span>{todos.length} total</span>
        <span>{completed} completed</span>
      </footer>
    </div>
  );
}
