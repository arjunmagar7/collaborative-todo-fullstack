import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";

const emptyForm = { title: "", description: "", dueDate: "" };
function dateLabel(value) {
  if (!value) return "No due date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid due date";
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
export default function Dashboard() {
  const { token, user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try { setTasks(await apiRequest("/tasks", { token })); }
    catch (err) { setNotice(err.message); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { loadTasks(); }, [loadTasks]);

  const visibleTasks = useMemo(() => tasks.filter(task =>
    filter === "all" || (filter === "active" && !task.isCompleted) || (filter === "done" && task.isCompleted)
  ), [tasks, filter]);

  async function submitTask(e) {
    e.preventDefault(); setNotice(""); setBusy(true);
    const payload = { ...form, dueDate: form.dueDate || null };
    try {
      if (editing) {
        const updated = await apiRequest(`/tasks/${editing}`, { token, method: "PUT", body: JSON.stringify(payload) });
        setTasks(current => current.map(task => task._id === updated._id ? updated : task));
        setNotice("Task updated successfully.");
      } else {
        const created = await apiRequest("/tasks", { token, method: "POST", body: JSON.stringify(payload) });
        setTasks(current => [created, ...current]);
        setNotice("Task created successfully.");
      }
      setForm(emptyForm); setEditing(null);
    } catch (err) { setNotice(err.message); }
    finally { setBusy(false); }
  }
  function startEdit(task) {
    setEditing(task._id);
    setForm({ title: task.title, description: task.description || "", dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0,10) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function toggleTask(task) {
    try {
      const updated = await apiRequest(`/tasks/${task._id}`, { token, method: "PATCH", body: JSON.stringify({ isCompleted: !task.isCompleted }) });
      setTasks(current => current.map(item => item._id === updated._id ? updated : item));
    } catch (err) { setNotice(err.message); }
  }
  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await apiRequest(`/tasks/${task._id}`, { token, method: "DELETE" });
      setTasks(current => current.filter(item => item._id !== task._id));
      setNotice("Task deleted successfully.");
    } catch (err) { setNotice(err.message); }
  }
  function cancelEdit() { setEditing(null); setForm(emptyForm); }

  return <main className="dashboard">
    <header className="topbar"><div className="brand"><span className="brand-mark small">✓</span><span>TaskFlow</span></div>
      <div className="top-user"><span>Hi, {user?.name || "there"}</span><button className="quiet-button" onClick={logout}>Log out</button></div>
    </header>
    <section className="welcome"><div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Make today count.</h1><p className="muted">A clear list helps you focus on what matters.</p></div>
      <div className="stat-pill"><strong>{tasks.filter(t=>!t.isCompleted).length}</strong><span>tasks to do</span></div>
    </section>
    {notice && <div className="notice" role="status"><span>{notice}</span><button aria-label="Dismiss notification" onClick={()=>setNotice("")}>×</button></div>}
    <section className="task-entry">
      <div className="section-heading"><div><p className="eyebrow">{editing ? "UPDATE ITEM" : "GET IT OUT OF YOUR HEAD"}</p><h2>{editing ? "Edit task" : "Add a task"}</h2></div></div>
      <form onSubmit={submitTask} className="task-form">
        <label>Task title<input required maxLength="100" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What needs to get done?" /></label>
        <label>Description<textarea maxLength="1000" rows="2" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add a few details (optional)" /></label>
        <label>Due date<input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} /></label>
        <div className="form-actions"><button className="primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Add task"}</button>{editing && <button type="button" className="secondary" onClick={cancelEdit}>Cancel</button>}</div>
      </form>
    </section>
    <section className="task-section">
      <div className="section-heading list-heading"><div><p className="eyebrow">YOUR TASKS</p><h2>Things in progress</h2></div>
        <div className="filters" aria-label="Filter tasks">{[["all","All"],["active","To do"],["done","Completed"]].map(([key,label])=><button key={key} className={filter===key?"filter active-filter":"filter"} onClick={()=>setFilter(key)}>{label}</button>)}</div>
      </div>
      {loading ? <div className="task-grid">{[1,2,3].map(n=><div className="skeleton" key={n}><i/><i/><i/></div>)}</div>
      : visibleTasks.length === 0 ? <div className="empty-state"><div className="empty-icon">✦</div><h3>{tasks.length ? "Nothing in this view" : "Your list is a blank page"}</h3><p className="muted">{tasks.length ? "Try another filter." : "Add your first task above to get started."}</p></div>
      : <div className="task-grid">{visibleTasks.map(task=><article className={`task-card ${task.isCompleted?"completed":""}`} key={task._id}>
        <div className="task-card-top"><button className={`check ${task.isCompleted?"checked":""}`} aria-label={task.isCompleted?"Mark as not complete":"Mark as complete"} onClick={()=>toggleTask(task)}>{task.isCompleted?"✓":""}</button><span className="due">{dateLabel(task.dueDate)}</span></div>
        <h3>{task.title}</h3><p className="task-description">{task.description || "No description added."}</p>
        <div className="task-card-bottom"><span className={`status ${task.isCompleted?"done-status":""}`}>{task.isCompleted?"Completed":"In progress"}</span><div><button className="text-action" onClick={()=>startEdit(task)}>Edit</button><button className="text-action danger-text" onClick={()=>deleteTask(task)}>Delete</button></div></div>
      </article>)}</div>}
    </section>
    <footer className="footer">TaskFlow · Stay focused, one task at a time.</footer>
  </main>;
}
