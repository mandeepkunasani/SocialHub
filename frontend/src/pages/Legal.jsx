import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SITE } from "../config";

export default function Legal() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <main className="narrow legal">
      <section className="card" id="privacy">
        <h1>Privacy Policy</h1>
        <p className="muted small">Last updated: December 2026</p>
        <p>
          {SITE.name} collects only what it needs to run the service: your name, username, email address, the
          posts, photos and comments you share, and who you follow. Passwords are stored as one-way encrypted
          hashes and are never visible to anyone, including us.
        </p>
        <p>
          Your posts, profile photo, bio and follower counts are public to other {SITE.name} users. Your email
          address is never shown publicly. We do not sell your data to anyone.
        </p>
        <p>
          You can edit or delete your posts at any time. To delete your account or get a copy of your data,
          email <a href={`mailto:${SITE.support.email}`}>{SITE.support.email}</a>.
        </p>
      </section>

      <section className="card" id="terms">
        <h1>Terms of Use</h1>
        <p>By creating an account you agree to:</p>
        <ul>
          <li>Be at least 13 years old and give accurate sign-up information.</li>
          <li>Not post content that is illegal, hateful, harassing, sexually explicit or that you don't have the rights to.</li>
          <li>Not impersonate others, spam, or try to break or misuse the service.</li>
        </ul>
        <p>
          We may remove content or suspend accounts that break these rules. The service is provided “as is”.
          Questions? Contact {SITE.author} at{" "}
          <a href={`mailto:${SITE.support.email}`}>{SITE.support.email}</a> or{" "}
          <a href={SITE.support.phoneHref}>{SITE.support.phone}</a>.
        </p>
      </section>
    </main>
  );
}
