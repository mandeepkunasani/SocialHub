import { useState } from "react";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { SITE } from "../config";

const FAQ = [
  ["How do I change my profile photo?", "Open your profile, tap the 📷 icon on your picture and choose a new image (JPG, PNG, WEBP or GIF up to 5 MB)."],
  ["Can I edit or delete a post?", "Yes. Tap the ⋯ menu on any of your own posts and choose Edit or Delete. Edited posts show an “edited” label."],
  ["What is the Following feed?", "It shows posts only from people you follow (plus your own). “For you” shows everyone's latest posts."],
  ["I forgot my password. What do I do?", `Email ${SITE.support.email} from your registered email address and we'll help you get back into your account.`],
  ["How do I report a post or user?", "Raise a ticket below with the category “Content issue” and include the username. We review every report."],
  ["How do I delete my account?", `Send a request from your registered email to ${SITE.support.email}. Your account and posts will be removed within 7 days.`],
];

export default function Support() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || user?.username || "",
    email: user?.email || "",
    category: "account",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post("/support/tickets", form);
      setStatus({ type: "ok", text: data.message });
      setForm({ ...form, message: "" });
    } catch (err) {
      setStatus({ type: "err", text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="support">
      <section className="support-hero">
        <h1>Help &amp; Customer Support</h1>
        <p className="lead">We're here to help. Reach us any way you like.</p>
      </section>

      <section className="contact-grid">
        <a className="card contact" href={`mailto:${SITE.support.email}`}>
          <span className="contact-icon">✉️</span>
          <h3>Email us</h3>
          <p>{SITE.support.email}</p>
          <span className="muted small">Reply within 24 hours</span>
        </a>
        <a className="card contact" href={SITE.support.phoneHref}>
          <span className="contact-icon">📞</span>
          <h3>Call us</h3>
          <p>{SITE.support.phone}</p>
          <span className="muted small">{SITE.support.hours}</span>
        </a>
        <a className="card contact" href={SITE.support.whatsapp} target="_blank" rel="noreferrer">
          <span className="contact-icon">💬</span>
          <h3>WhatsApp</h3>
          <p>{SITE.support.phone}</p>
          <span className="muted small">Chat with us</span>
        </a>
      </section>

      <div className="support-cols">
        <section className="card">
          <h2>Raise a support ticket</h2>
          {status.text && <div className={status.type === "ok" ? "alert alert-ok" : "alert"}>{status.text}</div>}
          <form className="stack" onSubmit={submit}>
            <div className="two">
              <label>
                Your name
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Email
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </label>
            </div>
            <label>
              Topic
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="account">Account &amp; login</option>
                <option value="bug">Something isn't working</option>
                <option value="content">Content issue / report</option>
                <option value="feedback">Feedback &amp; ideas</option>
                <option value="other">Other</option>
              </select>
            </label>
            <label>
              How can we help?
              <textarea required rows={5} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </label>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Submit ticket"}</button>
          </form>
        </section>

        <section className="card">
          <h2>Frequently asked questions</h2>
          {FAQ.map(([q, a]) => (
            <details key={q} className="faq">
              <summary>{q}</summary>
              <p className="muted">{a}</p>
            </details>
          ))}
        </section>
      </div>

      <p className="center muted small">
        {SITE.name} is designed, developed and supported by <strong>{SITE.author}</strong>.
      </p>
    </main>
  );
}
