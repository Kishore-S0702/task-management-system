import { useEffect, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch tasks from MongoDB
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to fetch tasks");
      }

      const data = await response.json();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Add new task
  const addTask = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      alert("Please enter a task title");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          completed: false,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      setTitle("");
      setDescription("");
      fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Complete / Pending task
  const toggleTask = async (task) => {
    try {
      const response = await fetch(`${API_URL}/${task._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          completed: !task.completed,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update task");
      }

      fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Delete task
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete task");
      }

      fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  };

  // Search and filter
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.description?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Pending" && !task.completed) ||
      (filter === "Completed" && task.completed);

    return matchesSearch && matchesFilter;
  });

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const pendingCount = tasks.length - completedCount;

  return (
    <div className="app">

      <header className="header">
        <div>
          <h1>TaskFlow</h1>
          <p>Organize your work. Achieve your goals.</p>
        </div>
        <div className="header-icon">✓</div>
      </header>

      <main className="container">

        <section className="welcome">
          <h2>My Tasks</h2>
          <p>Manage your daily activities in one place.</p>
        </section>

        <section className="stats">

          <div className="stat-card">
            <span>Total Tasks</span>
            <h2>{tasks.length}</h2>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <h2>{pendingCount}</h2>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <h2>{completedCount}</h2>
          </div>

        </section>

        <section className="add-section">
          <h2>Add New Task</h2>

          <form onSubmit={addTask}>
            <input
              type="text"
              placeholder="Enter task title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              placeholder="Enter task description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button type="submit" className="add-btn">
              + Add Task
            </button>
          </form>
        </section>

        <section className="task-section">

          <div className="task-heading">
            <h2>My Task List</h2>

            <input
              className="search"
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filters">
            {["All", "Pending", "Completed"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={filter === item ? "active" : ""}
              >
                {item}
              </button>
            ))}
          </div>

          {loading && <p className="message">Loading tasks...</p>}

          {error && <p className="error">{error}</p>}

          {!loading && filteredTasks.length === 0 && (
            <p className="message">No tasks found.</p>
          )}

          <div className="task-list">

            {filteredTasks.map((task) => (
              <div className="task-card" key={task._id}>

                <div className="task-info">
                  <h3 className={task.completed ? "done" : ""}>
                    {task.title}
                  </h3>

                  <p>{task.description}</p>

                  <span
                    className={
                      task.completed
                        ? "status completed"
                        : "status pending"
                    }
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </span>
                </div>

                <div className="task-actions">

                  <button
                    className="complete-btn"
                    onClick={() => toggleTask(task)}
                  >
                    {task.completed ? "Undo" : "Complete"}
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task._id)}
                  >
                    Delete
                  </button>

                </div>

              </div>
            ))}

          </div>

        </section>

      </main>

      <footer>
        <p>© 2026 TaskFlow | Task Management System</p>
      </footer>

    </div>
  );
}

export default App;