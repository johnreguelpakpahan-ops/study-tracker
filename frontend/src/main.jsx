import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api";
import "./style.css";

const STATUS = { todo: "Belum mulai", in_progress: "Dikerjakan", done: "Selesai" };
const values = (e) => Object.fromEntries(new FormData(e.target));

function Auth({ onLogin }) {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const data = values(e);
    try {
      if (isNew) await api("register/", "POST", data);
      const { access } = await api("login/", "POST", data);
      localStorage.setItem("token", access);
      onLogin();
    } catch (err) { setError(err.message); }
  }
  return (
    <main className="auth">
      <h1>Study Tracker</h1>
      <form onSubmit={submit}>
        <input name="username" placeholder="Username" required />
        <input name="password" type="password" placeholder="Password (min. 8)" required />
        <button>{isNew ? "Daftar" : "Masuk"}</button>
      </form>
      <p role="alert">{error}</p>
      <button className="link" onClick={() => setNew(!isNew)}>
        {isNew ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
      </button>
    </main>
  );
}

function Dashboard({ onLogout }) {
  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);
  const [filter, setFilter] = useState({ course: "", status: "" });
  const [error, setError] = useState("");

  async function load() {
    const [s, t] = await Promise.all([api("stats/"), api("topics/?" + new URLSearchParams(filter))]);
    setCourses(s);
    setTopics(t);
  }
  useEffect(() => { load().catch((e) => setError(e.message)); }, [filter]);

  async function run(...args) {
    try { await api(...args); await load(); setError(""); return true; }
    catch (e) { setError(e.message); return false; }
  }
  async function add(e, path) {
    e.preventDefault();
    const form = e.target;
    if (await run(path, "POST", values(e))) form.reset();
  }
  const options = courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>);

  return (
    <main>
      <header><h1>Study Tracker</h1><button className="link" onClick={onLogout}>Keluar</button></header>
      <p role="alert">{error}</p>

      <section className="stats">
        {courses.map((c) => (
          <article key={c.id}>
            <h3>{c.name}</h3>
            <p>{+c.done} dari {+c.target} jam</p>
            <progress value={+c.done} max={+c.target || 1} />
            <button className="link" onClick={() => confirm("Hapus mata kuliah beserta topiknya?") && run(`courses/${c.id}/`, "DELETE")}>Hapus</button>
          </article>
        ))}
      </section>

      <form onSubmit={(e) => add(e, "courses/")}>
        <input name="name" placeholder="Mata kuliah baru" required />
        <button>Tambah mata kuliah</button>
      </form>
      <form onSubmit={(e) => add(e, "topics/")}>
        <select name="course" required>{options}</select>
        <input name="title" placeholder="Topik" required />
        <input name="target_hours" type="number" min="0" step="0.5" placeholder="Target jam" required />
        <input name="note" placeholder="Catatan singkat" />
        <button>Tambah topik</button>
      </form>

      <div className="filters">
        <select aria-label="Filter mata kuliah" onChange={(e) => setFilter({ ...filter, course: e.target.value })}>
          <option value="">Semua mata kuliah</option>{options}
        </select>
        <select aria-label="Filter status" onChange={(e) => setFilter({ ...filter, status: e.target.value })}>
          <option value="">Semua status</option>
          {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {!topics.length && <p>Belum ada topik di sini.</p>}
      <ul>
        {topics.map((t) => (
          <li key={t.id} className={t.status}>
            <div>
              <strong>{t.title}</strong>
              <small>{courses.find((c) => c.id === t.course)?.name}, target {+t.target_hours} jam</small>
              <input aria-label="Catatan" defaultValue={t.note} placeholder="Catatan"
                onBlur={(e) => e.target.value !== t.note && run(`topics/${t.id}/`, "PATCH", { note: e.target.value })} />
            </div>
            <label>Jam selesai
              <input type="number" min="0" step="0.5" defaultValue={+t.done_hours}
                onBlur={(e) => +e.target.value !== +t.done_hours && run(`topics/${t.id}/`, "PATCH", { done_hours: e.target.value })} />
            </label>
            <select aria-label="Status" value={t.status} onChange={(e) => run(`topics/${t.id}/`, "PATCH", { status: e.target.value })}>
              {Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button className="link" onClick={() => run(`topics/${t.id}/`, "DELETE")}>Hapus</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function App() {
  const [logged, setLogged] = useState(!!localStorage.getItem("token"));
  return logged
    ? <Dashboard onLogout={() => { localStorage.clear(); setLogged(false); }} />
    : <Auth onLogin={() => setLogged(true)} />;
}
createRoot(document.getElementById("root")).render(<App />);
