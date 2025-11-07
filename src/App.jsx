import React, { useEffect, useState } from "react";

// JSON feed URL
const SAMPLE_URL =
  "https://raw.githubusercontent.com/BitcotDev/fresher-machin-test/main/json/sample.json";

// Built-in fallback contacts
const FALLBACK_CONTACTS = [
  {
    id: 1,
    first_name: "Alice",
    last_name: "Johnson",
    email: "alice.johnson@example.com",
    phone: "+15551234567",
    dob: "1990-01-01",
  },
  {
    id: 2,
    first_name: "Bob",
    last_name: "Kumar",
    email: "bob.kumar@example.com",
    phone: "+919876543210",
    dob: "1992-05-10",
  },
];

// Utility: normalize a single contact object from any shape to our canonical shape
function normalizeContactRaw(raw, fallbackId) {
  // Accept many possible source keys
  const rawFirst =
    raw.first_name ?? raw.firstName ?? raw.firstname ?? raw.given_name ?? "";
  const rawLast =
    raw.last_name ?? raw.lastName ?? raw.lastname ?? raw.family_name ?? "";
  const rawName = raw.name ?? raw.full_name ?? raw.fullname ?? "";
  const email = raw.email ?? raw.mail ?? "";
  const phone = raw.phone ?? raw.mobile ?? raw.telephone ?? raw.contact ?? "";

  let first = (typeof rawFirst === "string" ? rawFirst.trim() : "") || "";
  let last = (typeof rawLast === "string" ? rawLast.trim() : "") || "";

  // If there's a combined name, attempt to split
  if ((!first && !last) && rawName) {
    const parts = String(rawName).trim().split(/\s+/);
    if (parts.length === 1) {
      first = parts[0];
    } else if (parts.length > 1) {
      first = parts[0];
      last = parts.slice(1).join(" ");
    }
  }

  // If still missing but email exists, derive a friendly first name from email local-part
  if (!first && email) {
    const local = String(email).split("@")[0].replace(/[._\-]/g, " ");
    const p = local.split(/\s+/);
    if (p.length) first = p[0];
  }

  // Ensure id
  const id = raw.id ?? raw._id ?? fallbackId ?? Date.now() + Math.random();

  return {
    id,
    first_name: first,
    last_name: last,
    email: email || "",
    phone: phone || "",
    dob: raw.dob ?? raw.birthdate ?? raw.date_of_birth ?? "",
    // keep original raw for debugging if helpful
    _raw: raw,
  };
}

// Validation helper (unchanged logic)
function validateContact(contact) {
  const errors = {};

  const first = (contact.first_name || "").trim();
  const last = (contact.last_name || "").trim();
  const email = (contact.email || "").trim();
  let phoneRaw = (contact.phone || "").trim();

  const preservePlus = phoneRaw.startsWith("+");
  let phoneDigits = phoneRaw.replace(/[^\d]/g, "");
  let phone = preservePlus ? `+${phoneDigits}` : phoneDigits;

  if (!first) errors.first_name = "First name is required";
  if (!last) errors.last_name = "Last name is required";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) errors.email = "Valid email required";

  const phoneRegex = /^\+?\d{7,15}$/;
  if (!phone || !phoneRegex.test(phone)) {
    errors.phone = "Phone must be 7–15 digits (optional +)";
  }

  const normalized = {
    ...contact,
    first_name: first,
    last_name: last,
    email,
    phone,
  };

  return { errors, normalized };
}

function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center" style={{ background: "rgba(0,0,0,0.35)" }}>
      <div style={{ background: "var(--panel, #f8fafc)", color: "var(--text, #111827)", borderRadius: 16, padding: 20, width: "100%", maxWidth: 760, boxShadow: "0 22px 60px rgba(0,0,0,0.07)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0, fontSize: 18 }}>{title}</h3>
          <button onClick={onClose} aria-label="Close" style={{ background: "transparent", border: "none", fontSize: 18 }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ContactForm({ initial = {}, onCancel, onSubmit }) {
  const [form, setForm] = useState({
    id: initial.id || Date.now(),
    first_name: initial.first_name || "",
    last_name: initial.last_name || "",
    email: initial.email || "",
    phone: initial.phone || "",
    dob: initial.dob || "",
  });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const { errors: v, normalized } = validateContact(form);
    setErrors(v);
    if (Object.keys(v).length === 0) onSubmit(normalized);
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div>
          <label style={{ display: "block", marginBottom: 6, color: "var(--muted,#4b5563)" }}>First Name</label>
          <input name="first_name" value={form.first_name} onChange={handleChange} className="input" />
          {errors.first_name && <p style={{ color: "var(--danger,#dc2626)", marginTop: 6 }}>{errors.first_name}</p>}
        </div>
        <div>
          <label style={{ display: "block", marginBottom: 6, color: "var(--muted,#4b5563)" }}>Last Name</label>
          <input name="last_name" value={form.last_name} onChange={handleChange} className="input" />
          {errors.last_name && <p style={{ color: "var(--danger,#dc2626)", marginTop: 6 }}>{errors.last_name}</p>}
        </div>
      </div>

      <div>
        <label style={{ display: "block", marginBottom: 6, color: "var(--muted,#4b5563)" }}>Email</label>
        <input type="email" name="email" value={form.email} onChange={handleChange} className="input" />
        {errors.email && <p style={{ color: "var(--danger,#dc2626)", marginTop: 6 }}>{errors.email}</p>}
      </div>

      <div>
        <label style={{ display: "block", marginBottom: 6, color: "var(--muted,#4b5563)" }}>Phone</label>
        <input type="tel" inputMode="tel" name="phone" value={form.phone} onChange={handleChange} className="input" />
        {errors.phone && <p style={{ color: "var(--danger,#dc2626)", marginTop: 6 }}>{errors.phone}</p>}
      </div>

      <div>
        <label style={{ display: "block", marginBottom: 6, color: "var(--muted,#4b5563)" }}>Date of Birth</label>
        <input type="date" name="dob" value={form.dob} onChange={handleChange} className="input" />
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
        <button type="button" onClick={onCancel} style={{ padding: "10px 14px", borderRadius: 10, background: "#eef2f5", border: "none", cursor: "pointer" }}>
          Cancel
        </button>
        <button type="submit" style={{ padding: "10px 14px", borderRadius: 10, background: "var(--accent-2,#2563eb)", color: "#fff", border: "none", cursor: "pointer" }}>
          Save
        </button>
      </div>
    </form>
  );
}

export default function App() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [showView, setShowView] = useState(false);
  const [selected, setSelected] = useState(null);

  // load and normalize data (localStorage first, then fetch)
  useEffect(() => {
    let mounted = true;

    async function loadData() {
      // try localStorage
      const saved = localStorage.getItem("contacts_v1");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (mounted && Array.isArray(parsed)) {
            const normalized = parsed.map((r, i) => normalizeContactRaw(r, r.id ?? Date.now() + i));
            setContacts(normalized);
            setLoading(false);
            return;
          }
        } catch {}
      }

      // fetch remote
      try {
        const res = await fetch(SAMPLE_URL);
        if (!res.ok) throw new Error("bad status");
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.contacts || data.results || [];
        const normalized = list.map((c, idx) => normalizeContactRaw(c, Date.now() + idx));
        if (mounted) {
          setContacts(normalized);
          localStorage.setItem("contacts_v1", JSON.stringify(normalized));
        }
      } catch (err) {
        // fallback
        if (mounted) {
          setError("Failed to fetch remote contacts — using local demo list");
          const normalized = FALLBACK_CONTACTS.map((c) => normalizeContactRaw(c, c.id));
          setContacts(normalized);
          localStorage.setItem("contacts_v1", JSON.stringify(normalized));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  // persist normalized contacts
  useEffect(() => {
    if (!loading) {
      try {
        localStorage.setItem("contacts_v1", JSON.stringify(contacts));
      } catch {}
    }
  }, [contacts, loading]);

  // CRUD
  const handleAdd = (c) => {
    const n = normalizeContactRaw(c, Date.now() + Math.random());
    setContacts((p) => [n, ...p]);
    setShowAdd(false);
  };

  const handleEdit = (updated) => {
    const n = normalizeContactRaw(updated, updated.id);
    setContacts((p) => p.map((x) => (x.id === updated.id ? n : x)));
    setShowEdit(false);
    setSelected(null);
  };

  const handleDelete = (id) => {
    if (window.confirm("Delete this contact?")) {
      setContacts((p) => p.filter((c) => c.id !== id));
    }
  };

  // filtered list (skip nameless)
  const filtered = contacts.filter((c) => {
    if (!c.first_name && !c.last_name) return false;
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.first_name || "").toLowerCase().includes(q) ||
      (c.last_name || "").toLowerCase().includes(q) ||
      (c.phone || "").toLowerCase().includes(q)
    );
  });

  // display name helper
  function displayName(c) {
    const first = c.first_name || "";
    const last = c.last_name || "";
    if (first || last) return `${first}${last ? " " + last : ""}`.trim();
    if (c._raw?.name) return c._raw.name;
    if (c._raw?.full_name) return c._raw.full_name;
    if (c.email) return c.email.split("@")[0];
    return "Unknown";
  }

  return (
    <div style={{ minHeight: "100vh", padding: 28, background: "var(--bg, #ffffff)", color: "var(--text, #111827)" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>Contacts</h1>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <input type="search" aria-label="Search contacts" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, last name or phone" className="search-input" style={{ width: 360, maxWidth: "40vw" }} />
            <button onClick={() => setShowAdd(true)} style={{ padding: "10px 14px", borderRadius: 12, background: "var(--accent,#059669)", color: "#04211b", border: "none", cursor: "pointer", fontWeight: 700 }}>
              + Add
            </button>
          </div>
        </header>

        {loading && <p>Loading...</p>}
        {error && <p style={{ color: "var(--danger,#dc2626)" }}>{error}</p>}

        {!loading && (
          <div className="bg-white" style={{ borderRadius: 12, padding: 12 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
              <thead style={{ background: "transparent" }}>
                <tr>
                  <th style={{ textAlign: "left", padding: 12, color: "var(--muted,#6b7280)", fontWeight: 700 }}>Name</th>
                  <th style={{ textAlign: "left", padding: 12, color: "var(--muted,#6b7280)", fontWeight: 700 }}>Email</th>
                  <th style={{ textAlign: "left", padding: 12, color: "var(--muted,#6b7280)", fontWeight: 700 }}>Phone</th>
                  <th style={{ padding: 12, textAlign: "center", color: "var(--muted,#6b7280)", fontWeight: 700 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr key={c.id} style={{ borderTop: "1px solid rgba(0,0,0,0.04)" }}>
                    <td style={{ padding: 12, fontWeight: 600, color: "#111827", textTransform: "capitalize" }}>{displayName(c)}</td>
                    <td style={{ padding: 12 }}>{c.email}</td>
                    <td style={{ padding: 12 }}>{c.phone}</td>
                    <td style={{ padding: 12, textAlign: "center" }}>
                      <div style={{ display: "inline-flex", gap: 8 }}>
                        <button onClick={() => { setSelected(c); setShowView(true); }} style={{ padding: "6px 8px", borderRadius: 8, border: "none", background: "#e6f0ff", cursor: "pointer" }}>👁</button>
                        <button onClick={() => { setSelected(c); setShowEdit(true); }} style={{ padding: "6px 8px", borderRadius: 8, border: "none", background: "#fff7e6", cursor: "pointer" }}>✎</button>
                        <button onClick={() => handleDelete(c.id)} style={{ padding: "6px 8px", borderRadius: 8, border: "none", background: "#ffe6e6", cursor: "pointer" }}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: "center", color: "var(--muted,#6b7280)", padding: 30 }}>
                      No contacts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Modal */}
        <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Contact">
          <ContactForm onCancel={() => setShowAdd(false)} onSubmit={handleAdd} />
        </Modal>

        {/* Edit Modal */}
        <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Contact">
          {selected && <ContactForm initial={selected} onCancel={() => setShowEdit(false)} onSubmit={handleEdit} />}
        </Modal>

        {/* View Modal */}
        <Modal open={showView} onClose={() => setShowView(false)} title="Contact Details">
          {selected && (
            <div style={{ display: "grid", gap: 8 }}>
              <div><strong>Name:</strong> {displayName(selected)}</div>
              <div><strong>Email:</strong> {selected.email}</div>
              <div><strong>Phone:</strong> {selected.phone}</div>
              {selected.dob && <div><strong>DOB:</strong> {selected.dob}</div>}
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
}
