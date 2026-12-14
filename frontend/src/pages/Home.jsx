import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { SITE } from "../config";
import Avatar from "../components/Avatar";
import Composer from "../components/Composer";
import FollowButton from "../components/FollowButton";
import PostList from "../components/PostList";

export default function Home() {
  const { user } = useAuth();
  const [tab, setTab] = useState("all");
  const [fresh, setFresh] = useState(null);
  const [suggested, setSuggested] = useState([]);

  useEffect(() => {
    api.get("/users").then(({ data }) => setSuggested(data.users.slice(0, 5))).catch(() => {});
  }, []);

  return (
    <main className="layout">
      <aside className="side-left">
        <div className="card me-card">
          <div className="me-cover" />
          <Avatar user={user} size={72} />
          <h3>{user.name || user.username}</h3>
          <span className="muted">@{user.username}</span>
          {user.bio && <p className="small">{user.bio}</p>}
          <div className="me-stats">
            <div><b>{user.followers.length}</b><span>Followers</span></div>
            <div><b>{user.following.length}</b><span>Following</span></div>
          </div>
          <Link to={`/u/${user.username}`} className="btn btn-ghost btn-sm btn-block">View profile</Link>
        </div>
      </aside>

      <section className="feed">
        <Composer onCreated={setFresh} />

        <div className="tabs">
          <button className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>For you</button>
          <button className={tab === "following" ? "active" : ""} onClick={() => setTab("following")}>Following</button>
        </div>

        <PostList
          params={{ feed: tab }}
          prepend={fresh}
          empty={
            tab === "following" ? (
              <>
                <h3>Your Following feed is quiet</h3>
                <p className="muted">Follow people to see their posts here.</p>
                <Link to="/explore" className="btn btn-primary">Find people</Link>
              </>
            ) : (
              <>
                <h3>No posts yet</h3>
                <p className="muted">Be the first to share something!</p>
              </>
            )
          }
        />
      </section>

      <aside className="side-right">
        <div className="card">
          <h4>People you may know</h4>
          {suggested.length === 0 && <p className="muted small">No suggestions right now.</p>}
          {suggested.map((u) => (
            <div key={u._id} className="person-row">
              <Link to={`/u/${u.username}`} className="person">
                <Avatar user={u} size={38} />
                <div>
                  <strong>{u.name || u.username}</strong>
                  <span className="muted small">@{u.username}</span>
                </div>
              </Link>
              <FollowButton target={u} small />
            </div>
          ))}
          <Link to="/explore" className="small">See all →</Link>
        </div>

        <div className="card help-card">
          <h4>Need help?</h4>
          <a href={`mailto:${SITE.support.email}`}>✉️ {SITE.support.email}</a>
          <a href={SITE.support.phoneHref}>📞 {SITE.support.phone}</a>
          <Link to="/support" className="small">Help Center →</Link>
        </div>
        <p className="muted small side-credit">
          © {new Date().getFullYear()} {SITE.name} · Made by {SITE.author}
        </p>
      </aside>
    </main>
  );
}
