import { useEffect, useMemo, useState } from "react";

const initialTasks = [
  {
    id: 1,
    title: "Design homepage",
    category: "Work",
    done: false,
    priority: "High",
    dueDateTime: "",
    notes: "Finish hero section and navbar",
    remindedAt: null,
    createdAt: Date.now() - 100000,
  },
  {
    id: 2,
    title: "Read 20 pages",
    category: "Study",
    done: true,
    priority: "Medium",
    dueDateTime: "",
    notes: "Chapter 3 reading",
    remindedAt: null,
    createdAt: Date.now() - 90000,
  },
  {
    id: 3,
    title: "Buy groceries",
    category: "Personal",
    done: false,
    priority: "Low",
    dueDateTime: "",
    notes: "Milk, bread, fruits",
    remindedAt: null,
    createdAt: Date.now() - 80000,
  },
];

const STORAGE_KEY = "task_manager_pro_v1";
const DARK_KEY = "task_manager_dark_mode";

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialTasks;
  });
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Work");
  const [priority, setPriority] = useState("Medium");
  const [dueDateTime, setDueDateTime] = useState("");
  const [notes, setNotes] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Newest");
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem(DARK_KEY);
    return saved ? JSON.parse(saved) : false;
  });
  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(DARK_KEY, JSON.stringify(darkMode));
  }, [darkMode]);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();

      setTasks((prev) => {
        let changed = false;

        const updated = prev.map((task) => {
          if (!task.done && task.dueDateTime) {
            const dueTime = new Date(task.dueDateTime).getTime();
            const isOverdue = now >= dueTime;
            const canRemindAgain =
              !task.remindedAt || now - task.remindedAt > 60000;

            if (isOverdue && canRemindAgain) {
              if (
                typeof Notification !== "undefined" &&
                Notification.permission === "granted"
              ) {
                new Notification("Task Reminder", {
                  body: `${task.title} is overdue. Please complete it.`,
                });
              }

              changed = true;
              return { ...task, remindedAt: now };
            }
          }
          return task;
        });

        return changed ? updated : prev;
      });
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const filteredTasks = useMemo(() => {
    let updated = tasks.filter((task) => {
      const matchesFilter =
        filter === "All"
          ? true
          : filter === "Completed"
          ? task.done
          : filter === "Pending"
          ? !task.done
          : filter === "Overdue"
          ? !task.done &&
            task.dueDateTime &&
            new Date(task.dueDateTime).getTime() < Date.now()
          : true;

      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.category.toLowerCase().includes(search.toLowerCase()) ||
        task.priority.toLowerCase().includes(search.toLowerCase()) ||
        task.notes.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });

    updated.sort((a, b) => {
      if (sortBy === "Newest") return b.createdAt - a.createdAt;
      if (sortBy === "Oldest") return a.createdAt - b.createdAt;
      if (sortBy === "Priority") {
        const order = { High: 3, Medium: 2, Low: 1 };
        return order[b.priority] - order[a.priority];
      }
      if (sortBy === "Due Soon") {
        const aTime = a.dueDateTime
          ? new Date(a.dueDateTime).getTime()
          : Number.MAX_SAFE_INTEGER;
        const bTime = b.dueDateTime
          ? new Date(b.dueDateTime).getTime()
          : Number.MAX_SAFE_INTEGER;
        return aTime - bTime;
      }
      return 0;
    });

    return updated;
  }, [tasks, filter, search, sortBy]);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.done).length;
    const pending = total - completed;
    const overdue = tasks.filter(
      (task) =>
        !task.done &&
        task.dueDateTime &&
        new Date(task.dueDateTime).getTime() < Date.now()
    ).length;
    return { total, completed, pending, overdue };
  }, [tasks]);

  function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      category,
      priority,
      dueDateTime,
      notes: notes.trim(),
      done: false,
      remindedAt: null,
      createdAt: Date.now(),
    };

    setTasks((prev) => [newTask, ...prev]);
    setTitle("");
    setCategory("Work");
    setPriority("Medium");
    setDueDateTime("");
    setNotes("");
  }

  function toggleTask(id) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, done: !task.done, remindedAt: null } : task
      )
    );
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((task) => !task.done));
  }

  function requestNotificationAccess() {
    if (typeof Notification === "undefined") {
      alert("This browser does not support notifications.");
      return;
    }

    Notification.requestPermission().then((permission) => {
      setNotificationPermission(permission);
    });
  }

  function getBadgeColor(selectedCategory) {
    switch (selectedCategory) {
      case "Work":
        return darkMode ? "#1e3a8a" : "#dbeafe";
      case "Study":
        return darkMode ? "#5b21b6" : "#ede9fe";
      case "Personal":
        return darkMode ? "#166534" : "#dcfce7";
      default:
        return darkMode ? "#334155" : "#e5e7eb";
    }
  }

  function getBadgeTextColor(selectedCategory) {
    switch (selectedCategory) {
      case "Work":
        return darkMode ? "#bfdbfe" : "#1d4ed8";
      case "Study":
        return darkMode ? "#ddd6fe" : "#6d28d9";
      case "Personal":
        return darkMode ? "#bbf7d0" : "#15803d";
      default:
        return darkMode ? "#e2e8f0" : "#374151";
    }
  }

  function getPriorityColor(selectedPriority) {
    switch (selectedPriority) {
      case "High":
        return {
          bg: darkMode ? "#7f1d1d" : "#fee2e2",
          text: darkMode ? "#fecaca" : "#b91c1c",
        };
      case "Medium":
        return {
          bg: darkMode ? "#78350f" : "#fef3c7",
          text: darkMode ? "#fde68a" : "#b45309",
        };
      default:
        return {
          bg: darkMode ? "#14532d" : "#dcfce7",
          text: darkMode ? "#bbf7d0" : "#15803d",
        };
    }
  }

  function formatDueDate(value) {
    if (!value) return "No reminder set";
    return new Date(value).toLocaleString();
  }

  const theme = darkMode ? darkStyles : lightStyles;

  return (
    <div style={theme.page}>
      <div style={theme.container}>
        <div style={theme.header}>
          <div>
            <h1 style={theme.title}>Task Manager Pro</h1>
            <p style={theme.subtitle}>
              Smart reminders, priority tracking, search, sorting, and dark
              mode.
            </p>
          </div>

          <div style={theme.headerActions}>
            <button
              style={theme.secondaryButton}
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "Light Mode" : "Dark Mode"}
            </button>
            <button
              style={theme.secondaryButton}
              onClick={requestNotificationAccess}
            >
              {notificationPermission === "granted"
                ? "Notifications On"
                : "Enable Reminders"}
            </button>
            <button style={theme.primaryButton} onClick={clearCompleted}>
              Clear Completed
            </button>
          </div>
        </div>

        <div style={theme.statsGrid}>
          <StatCard label="Total Tasks" value={stats.total} theme={theme} />
          <StatCard label="Completed" value={stats.completed} theme={theme} />
          <StatCard label="Pending" value={stats.pending} theme={theme} />
          <StatCard label="Overdue" value={stats.overdue} theme={theme} />
        </div>

        <div style={theme.mainGrid}>
          <div style={theme.card}>
            <h2 style={theme.cardTitle}>Add New Task</h2>
            <form onSubmit={addTask} style={theme.form}>
              <div>
                <label style={theme.label}>Task Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task title"
                  style={theme.input}
                />
              </div>

              <div style={theme.twoColumnGrid}>
                <div>
                  <label style={theme.label}>Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={theme.input}
                  >
                    <option value="Work">Work</option>
                    <option value="Study">Study</option>
                    <option value="Personal">Personal</option>
                  </select>
                </div>

                <div>
                  <label style={theme.label}>Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    style={theme.input}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={theme.label}>Reminder Date & Time</label>
                <input
                  type="datetime-local"
                  value={dueDateTime}
                  onChange={(e) => setDueDateTime(e.target.value)}
                  style={theme.input}
                />
              </div>

              <div>
                <label style={theme.label}>Notes</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add small notes for the task"
                  style={theme.textarea}
                />
              </div>

              <button type="submit" style={theme.primaryButton}>
                Add Task
              </button>
            </form>
          </div>

          <div style={theme.card}>
            <div style={theme.toolbar}>
              <h2 style={theme.cardTitle}>Your Tasks</h2>
              <div style={theme.toolbarControls}>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search task"
                  style={theme.smallInput}
                />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  style={theme.smallInput}
                >
                  <option value="All">All</option>
                  <option value="Completed">Completed</option>
                  <option value="Pending">Pending</option>
                  <option value="Overdue">Overdue</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={theme.smallInput}
                >
                  <option value="Newest">Newest</option>
                  <option value="Oldest">Oldest</option>
                  <option value="Priority">Priority</option>
                  <option value="Due Soon">Due Soon</option>
                </select>
              </div>
            </div>

            <div style={theme.taskList}>
              {filteredTasks.length > 0 ? (
                filteredTasks.map((task) => {
                  const priorityStyle = getPriorityColor(task.priority);
                  const isOverdue =
                    !task.done &&
                    task.dueDateTime &&
                    new Date(task.dueDateTime).getTime() < Date.now();

                  return (
                    <div
                      key={task.id}
                      style={{
                        ...theme.taskItem,
                        border: isOverdue
                          ? "1px solid #ef4444"
                          : theme.taskItem.border,
                      }}
                    >
                      <div style={theme.taskLeft}>
                        <input
                          type="checkbox"
                          checked={task.done}
                          onChange={() => toggleTask(task.id)}
                        />
                        <div>
                          <p
                            style={{
                              ...theme.taskTitle,
                              textDecoration: task.done
                                ? "line-through"
                                : "none",
                              color: task.done
                                ? theme.doneText
                                : theme.normalText,
                            }}
                          >
                            {task.title}
                          </p>

                          <div style={theme.metaRow}>
                            <span
                              style={{
                                ...theme.badge,
                                backgroundColor: getBadgeColor(task.category),
                                color: getBadgeTextColor(task.category),
                              }}
                            >
                              {task.category}
                            </span>

                            <span
                              style={{
                                ...theme.badge,
                                backgroundColor: priorityStyle.bg,
                                color: priorityStyle.text,
                              }}
                            >
                              {task.priority}
                            </span>

                            {isOverdue && (
                              <span style={theme.overdueBadge}>Overdue</span>
                            )}
                          </div>

                          <p style={theme.noteText}>
                            {task.notes || "No notes added"}
                          </p>
                          <p style={theme.dueText}>
                            Reminder: {formatDueDate(task.dueDateTime)}
                          </p>
                        </div>
                      </div>

                      <button
                        style={theme.deleteButton}
                        onClick={() => deleteTask(task.id)}
                      >
                        Delete
                      </button>
                    </div>
                  );
                })
              ) : (
                <div style={theme.emptyState}>No tasks found.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, theme }) {
  return (
    <div style={theme.statCard}>
      <p style={theme.statLabel}>{label}</p>
      <h3 style={theme.statValue}>{value}</h3>
    </div>
  );
}

const sharedStyles = {
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "24px",
  },
  headerActions: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  },
  mainGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1.35fr",
    gap: "22px",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
  },
  toolbarControls: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  taskList: {
    marginTop: "18px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
  },
  taskLeft: {
    display: "flex",
    alignItems: "flex-start",
    gap: "12px",
    flex: 1,
  },
  badge: {
    display: "inline-block",
    marginTop: "8px",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 700,
  },
  metaRow: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap",
    marginBottom: "8px",
  },
  overdueBadge: {
    display: "inline-block",
    marginTop: "8px",
    padding: "6px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 700,
    backgroundColor: "#fee2e2",
    color: "#b91c1c",
  },
  twoColumnGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
  },
};

const lightStyles = {
  ...sharedStyles,
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #e2e8f0, #f8fafc)",
    padding: "24px",
    fontFamily: "Inter, Arial, sans-serif",
  },
  title: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#0f172a",
  },
  subtitle: {
    marginTop: "8px",
    color: "#64748b",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: "22px",
    padding: "22px",
    boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
    backdropFilter: "blur(8px)",
  },
  cardTitle: {
    margin: 0,
    marginBottom: "14px",
    fontWeight: 700,
    color: "#0f172a",
    fontSize: "19px",
  },
  label: {
    display: "block",
    marginBottom: "6px",
    color: "#334155",
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #dbe2ea",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#f8fafc",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #dbe2ea",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#f8fafc",
    minHeight: "80px",
    resize: "vertical",
  },
  smallInput: {
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #dbe2ea",
    background: "#f8fafc",
  },
  primaryButton: {
    background: "linear-gradient(135deg, #0f172a, #1e3a8a)",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 700,
    boxShadow: "0 10px 20px rgba(30, 58, 138, 0.18)",
  },
  secondaryButton: {
    background: "#ffffff",
    color: "#0f172a",
    border: "1px solid #cbd5e1",
    borderRadius: "12px",
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 600,
  },
  taskItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "16px",
    border: "1px solid #e2e8f0",
    borderRadius: "18px",
    background: "#f8fafc",
  },
  taskTitle: {
    margin: 0,
    fontWeight: 700,
    fontSize: "16px",
  },
  noteText: {
    margin: "6px 0 0 0",
    color: "#475569",
    fontSize: "13px",
  },
  dueText: {
    margin: "4px 0 0 0",
    color: "#64748b",
    fontSize: "12px",
  },
  deleteButton: {
    backgroundColor: "#fff",
    color: "#ef4444",
    border: "1px solid #fecaca",
    borderRadius: "10px",
    padding: "8px 14px",
    cursor: "pointer",
    fontWeight: 700,
  },
  emptyState: {
    border: "1px dashed #cbd5e1",
    borderRadius: "14px",
    padding: "28px",
    textAlign: "center",
    color: "#64748b",
  },
  statCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: "18px",
    padding: "20px",
    boxShadow: "0 10px 24px rgba(15, 23, 42, 0.08)",
  },
  statLabel: {
    margin: 0,
    color: "#64748b",
    fontSize: "14px",
  },
  statValue: {
    margin: 0,
    marginTop: "8px",
    fontSize: "32px",
    fontWeight: 800,
    color: "#0f172a",
  },
  doneText: "#94a3b8",
  normalText: "#1e293b",
};

const darkStyles = {
  ...sharedStyles,
  page: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #020617, #0f172a)",
    padding: "24px",
    fontFamily: "Inter, Arial, sans-serif",
  },
  title: {
    margin: 0,
    fontSize: "38px",
    fontWeight: 800,
    color: "#f8fafc",
  },
  subtitle: {
    marginTop: "8px",
    color: "#94a3b8",
  },
  card: {
    backgroundColor: "rgba(15,23,42,0.88)",
    borderRadius: "22px",
    padding: "22px",
    boxShadow: "0 14px 34px rgba(0, 0, 0, 0.35)",
    border: "1px solid rgba(148,163,184,0.12)",
  },
  cardTitle: {
    margin: 0,
    marginBottom: "14px",
    fontWeight: 700,
    color: "#f8fafc",
    fontSize: "19px",
  },
  label: {
    display: "block",
    marginBottom: "6px",
    color: "#cbd5e1",
    fontWeight: 600,
  },
  input: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #334155",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#0f172a",
    color: "#f8fafc",
  },
  textarea: {
    width: "100%",
    padding: "12px",
    borderRadius: "12px",
    border: "1px solid #334155",
    fontSize: "14px",
    boxSizing: "border-box",
    background: "#0f172a",
    color: "#f8fafc",
    minHeight: "80px",
    resize: "vertical",
  },
  smallInput: {
    padding: "10px 12px",
    borderRadius: "10px",
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#f8fafc",
  },
  primaryButton: {
    background: "linear-gradient(135deg, #2563eb, #7c3aed)",
    color: "#ffffff",
    border: "none",
    borderRadius: "12px",
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 700,
  },
  secondaryButton: {
    background: "#0f172a",
    color: "#f8fafc",
    border: "1px solid #334155",
    borderRadius: "12px",
    padding: "12px 16px",
    cursor: "pointer",
    fontWeight: 600,
  },
  taskItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    padding: "16px",
    border: "1px solid #334155",
    borderRadius: "18px",
    background: "#0f172a",
  },
  taskTitle: {
    margin: 0,
    fontWeight: 700,
    fontSize: "16px",
  },
  noteText: {
    margin: "6px 0 0 0",
    color: "#94a3b8",
    fontSize: "13px",
  },
  dueText: {
    margin: "4px 0 0 0",
    color: "#94a3b8",
    fontSize: "12px",
  },
  deleteButton: {
    backgroundColor: "transparent",
    color: "#fca5a5",
    border: "1px solid #7f1d1d",
    borderRadius: "10px",
    padding: "8px 14px",
    cursor: "pointer",
    fontWeight: 700,
  },
  emptyState: {
    border: "1px dashed #334155",
    borderRadius: "14px",
    padding: "28px",
    textAlign: "center",
    color: "#94a3b8",
  },
  statCard: {
    backgroundColor: "rgba(15,23,42,0.9)",
    borderRadius: "18px",
    padding: "20px",
    boxShadow: "0 10px 24px rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(148,163,184,0.12)",
  },
  statLabel: {
    margin: 0,
    color: "#94a3b8",
    fontSize: "14px",
  },
  statValue: {
    margin: 0,
    marginTop: "8px",
    fontSize: "32px",
    fontWeight: 800,
    color: "#f8fafc",
  },
  doneText: "#64748b",
  normalText: "#f8fafc",
};
