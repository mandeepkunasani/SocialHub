import { Link } from "react-router-dom";
import { SITE } from "../config";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <strong>{SITE.name}</strong>
          <p className="muted">{SITE.tagline}</p>
          <p className="made-by">
            Made with ❤️ by{" "}
            <a href={SITE.authorUrl} target="_blank" rel="noreferrer">
              {SITE.author}
            </a>
          </p>
        </div>
        <div>
          <h4>Customer Support</h4>
          <a href={`mailto:${SITE.support.email}`}>✉️ {SITE.support.email}</a>
          <a href={SITE.support.phoneHref}>📞 {SITE.support.phone}</a>
          <span className="muted small">{SITE.support.hours}</span>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/support">Help &amp; Support</Link>
          <Link to="/legal#privacy">Privacy Policy</Link>
          <Link to="/legal#terms">Terms of Use</Link>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} {SITE.name} · Designed &amp; developed by {SITE.author}. All rights reserved.
      </div>
    </footer>
  );
}
