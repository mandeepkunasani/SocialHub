import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import Avatar from "../components/Avatar";
import FollowButton from "../components/FollowButton";

export default function Explore() {
  const [q, setQ] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .get("/users", { params: { q } })
        .then(({ data }) => setUsers(data.users))
        .catch(() => setUsers([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <main className="narrow">
      <h1 className="page-title">Explore people</h1>
      <div className="search">
        <span>🔍</span>
        <input autoFocus placeholder="Search by name or username" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div className="people-grid">
        {users.map((u) => (
          <div key={u._id} className="card person-card">
            <Link to={`/u/${u.username}`}>
              <Avatar user={u} size={72} />
              <strong>{u.name || u.username}</strong>
              <span className="muted small">@{u.username}</span>
            </Link>
            {u.bio && <p className="small muted clamp">{u.bio}</p>}
            <span className="small muted">{u.followers.length} followers</span>
            <FollowButton target={u} small />
          </div>
        ))}
      </div>

      {!loading && users.length === 0 && (
        <div className="card empty">
          <p className="muted">{q ? `No one matches “${q}”.` : "No other users yet — invite your friends!"}</p>
        </div>
      )}
    </main>
  );
}
