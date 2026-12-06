
import { useEffect, useMemo, useState } from "react";

import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  Search,
  Plus,
  BookOpen,
  ExternalLink,
  X,
  GraduationCap,
  LoaderCircle,
  FileText,
  ShieldCheck
} from "lucide-react";

import { auth, db, anonymousSignIn } from "./firebase";

const subjects = [
  "All",
  "Physics",
  "Chemistry",
  "Biology",
  "English"
];

function validDriveUrl(value) {
  try {
    const url = new URL(value.trim());

    return (
      url.protocol === "https:" &&
      ["drive.google.com", "docs.google.com"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [status, setStatus] = useState("Connecting to RT LEARNIX…");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    className: "Class 12",
    subject: "Physics",
    chapter: "",
    driveUrl: ""
  });

  // Firebase authentication
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(
      auth,
      async (user) => {
        if (user) {
          setAuthReady(true);
          setStatus("");
        } else {
          try {
            await anonymousSignIn();
          } catch (error) {
            console.error("Authentication error:", error);
            setStatus(
              "Could not connect. Check Anonymous Authentication in Firebase."
            );
          }
        }
      }
    );

    return () => unsubscribeAuth();
  }, []);

  // Live Firestore notes
  useEffect(() => {
    if (!authReady) return;

    const notesQuery = query(
      collection(db, "notes"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      notesQuery,
      (snapshot) => {
        setNotes(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data()
          }))
        );

        setStatus("");
      },
      (error) => {
        console.error("Firestore error:", error);
        setStatus(
          "Unable to load notes. Check your Firestore rules."
        );
      }
    );

    return () => unsubscribe();
  }, [authReady]);

  // Search and subject filtering
  const visibleNotes = useMemo(() => {
    const term = search.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesSubject =
        subject === "All" ||
        (note.subject || "").toLowerCase() === subject.toLowerCase();

      const matchesSearch =
        !term ||
        [
          note.title,
          note.className,
          note.subject,
          note.chapter
        ].some((value) =>
          (value || "").toLowerCase().includes(term)
        );

      return matchesSubject && matchesSearch;
    });
  }, [notes, search, subject]);

  // Publish a note
  async function submitNote(event) {
    event.preventDefault();

    if (!form.title.trim() || !form.subject.trim()) {
      alert("Please enter a note title and subject.");
      return;
    }

    if (!validDriveUrl(form.driveUrl)) {
      alert("Enter a valid HTTPS Google Drive or Google Docs link.");
      return;
    }

    setSaving(true);

    try {
      await addDoc(collection(db, "notes"), {
        title: form.title.trim(),
        className: form.className.trim(),
        subject: form.subject.trim(),
        chapter: form.chapter.trim(),
        driveUrl: form.driveUrl.trim(),
        createdAt: Date.now()
      });

      setForm({
        title: "",
        className: "Class 12",
        subject: "Physics",
        chapter: "",
        driveUrl: ""
      });

      setShowForm(false);

    } catch (error) {
      console.error("Publishing error:", error);

      alert(
        "Could not publish this note. Check your Firestore rules."
      );

    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="app-shell">

      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">
            <BookOpen size={21} />
          </span>

          <span>
            <strong>RT LEARNIX</strong>
            <small>STUDENT NOTES COMMUNITY</small>
          </span>
        </a>

        <button
          className="share-top"
          onClick={() => setShowForm(true)}
        >
          <Plus size={18} />
          <span>Share notes</span>
        </button>
      </header>

      <main>

        <section className="hero">
          <div className="eyebrow">
            <GraduationCap size={16} />
            LEARN · SHARE · GROW
          </div>

          <h1>
            Knowledge grows
            <br />
            <span>when shared.</span>
          </h1>

          <p>
            Discover and share Class 12 NCERT study materials
            with the RT LEARNIX student community.
          </p>

          <div className="hero-stats">
            <div>
              <strong>{notes.length}</strong>
              <span>Shared notes</span>
            </div>

            <div>
              <strong>4</strong>
              <span>Core subjects</span>
            </div>

            <div>
              <strong>Free</strong>
              <span>For students</span>
            </div>
          </div>
        </section>

        <section className="library-section">

          <div className="section-heading">
            <div>
              <span className="section-kicker">THE LIBRARY</span>
              <h2>Explore study notes</h2>
            </div>

            <span className="live-pill">
              <i />
              Live library
            </span>
          </div>

          <div className="search-wrap">
            <Search size={19} />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, class, subject or chapter…"
            />
          </div>

          <div className="filters">
            {subjects.map((item) => (
              <button
                key={item}
                className={
                  subject === item
                    ? "filter active"
                    : "filter"
                }
                onClick={() => setSubject(item)}
              >
                {item}
              </button>
            ))}
          </div>

          {status && (
            <div className="status">
              <LoaderCircle className="spin" size={18} />
              {status}
            </div>
          )}

          {!status && visibleNotes.length === 0 && (
            <div className="empty">

              <div className="empty-icon">
                <FileText size={27} />
              </div>

              <h3>
                {notes.length === 0
                  ? "Your library starts here"
                  : "No matching notes found"}
              </h3>

              <p>
                {notes.length === 0
                  ? "Be the first to share a useful Class 12 NCERT study resource."
                  : "Try another search or subject filter."}
              </p>

              {notes.length === 0 && (
                <button
                  className="primary-button"
                  onClick={() => setShowForm(true)}
                >
                  <Plus size={18} />
                  Share the first note
                </button>
              )}

            </div>
          )}

          <div className="notes-grid">
            {visibleNotes.map((note) => (
              <article className="note-card" key={note.id}>

                <div className="note-card-top">
                  <span className="subject-tag">
                    {note.subject || "Study note"}
                  </span>

                  <span className="file-icon">
                    <FileText size={19} />
                  </span>
                </div>

                <h3>{note.title || "Untitled note"}</h3>

                <p className="note-meta">
                  {note.className || "Class not specified"}
                  {note.chapter ? ` · ${note.chapter}` : ""}
                </p>

                <a
                  className="open-link"
                  href={note.driveUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Drive
                  <ExternalLink size={15} />
                </a>

              </article>
            ))}
          </div>

        </section>

        <section className="share-banner">

          <div className="banner-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h3>Have notes to share?</h3>
            <p>Help another student learn something new today.</p>
          </div>

          <button onClick={() => setShowForm(true)}>
            Share notes
            <Plus size={17} />
          </button>

        </section>

      </main>

      <footer>
        <strong>RT LEARNIX</strong>
        <span>Made for learners, powered by sharing.</span>
      </footer>

      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >

          <form className="modal" onSubmit={submitNote}>

            <div className="modal-head">

              <div>
                <span className="section-kicker">CONTRIBUTE</span>
                <h2>Share a study note</h2>
              </div>

              <button
                type="button"
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>

            </div>

            <label>
              Note title

              <input
                required
                maxLength="120"
                value={form.title}
                onChange={(e) =>
                  setForm({
                    ...form,
                    title: e.target.value
                  })
                }
                placeholder="e.g. Electrostatics revision notes"
              />
            </label>

            <div className="form-row">

              <label>
                Class

                <input
                  value={form.className}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      className: e.target.value
                    })
                  }
                  placeholder="Class 12"
                />
              </label>

              <label>
                Subject

                <select
                  value={form.subject}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      subject: e.target.value
                    })
                  }
                >
                  {subjects.slice(1).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

            </div>

            <label>
              Chapter (optional)

              <input
                value={form.chapter}
                onChange={(e) =>
                  setForm({
                    ...form,
                    chapter: e.target.value
                  })
                }
                placeholder="e.g. Electric Charges and Fields"
              />
            </label>

            <label>
              Google Drive / Docs sharing link

              <input
                required
                type="url"
                value={form.driveUrl}
                onChange={(e) =>
                  setForm({
                    ...form,
                    driveUrl: e.target.value
                  })
                }
                placeholder="https://drive.google.com/..."
              />
            </label>

            <p className="form-hint">
              Set the Drive file's General access to
              “Anyone with the link” as Viewer before sharing.
            </p>

            <button
              className="primary-button submit-button"
              disabled={saving}
            >
              {saving ? "Sharing…" : "Publish note"}
              <ExternalLink size={16} />
            </button>

          </form>
        </div>
      )}

    </div>
  );
}
