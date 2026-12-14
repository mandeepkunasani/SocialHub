import { Link } from "react-router-dom";
import { SITE } from "../config";

const FEATURES = [
  ["📸", "Share moments", "Post updates and photos with the people who matter."],
  ["🤝", "Follow friends", "Build your circle and see their posts in your Following feed."],
  ["💬", "Join the conversation", "Like, comment and share — every interaction is real-time."],
  ["🔒", "Safe & secure", "Encrypted passwords, protected sessions and you control your posts."],
];

export default function Landing() {
  return (
    <main className="landing">
      <section className="hero">
        <div className="hero-text">
          <span className="pill">✨ New: Following feed &amp; profile bios</span>
          <h1>
            Where your people <span className="grad">come together.</span>
          </h1>
          <p className="lead">
            {SITE.name} is a simple, friendly place to share what you're up to, discover new people and
            keep up with friends.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary btn-lg">Create free account</Link>
            <Link to="/login" className="btn btn-ghost btn-lg">I already have one</Link>
          </div>
          <p className="muted small">Made in India by {SITE.author}.</p>
        </div>

        <div className="hero-art" aria-hidden="true">
          <div className="mock-post m1">
            <div className="mock-head"><i style={{ background: "#ec4899" }} /> <b>diya</b> <em>2m</em></div>
            <p>Shipped my first design system today 🎉</p>
            <div className="mock-foot">❤️ 128 &nbsp; 💬 24</div>
          </div>
          <div className="mock-post m2">
            <div className="mock-head"><i style={{ background: "#14b8a6" }} /> <b>aarav</b> <em>1h</em></div>
            <div className="mock-img" />
            <div className="mock-foot">❤️ 342 &nbsp; 💬 51</div>
          </div>
          <div className="mock-post m3">
            <div className="mock-head"><i style={{ background: "#f59e0b" }} /> <b>rahul</b> <em>3h</em></div>
            <p>Who's watching the match this weekend? 🏏</p>
          </div>
        </div>
      </section>

      <section className="features">
        {FEATURES.map(([icon, title, text]) => (
          <div key={title} className="card feature">
            <span className="feature-icon">{icon}</span>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>

      <section className="card cta-band">
        <div>
          <h2>Questions before you join?</h2>
          <p className="muted">
            Our support team is happy to help — email{" "}
            <a href={`mailto:${SITE.support.email}`}>{SITE.support.email}</a> or call{" "}
            <a href={SITE.support.phoneHref}>{SITE.support.phone}</a>.
          </p>
        </div>
        <Link to="/support" className="btn btn-primary">Visit Help Center</Link>
      </section>
    </main>
  );
}
