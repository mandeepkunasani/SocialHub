import { useCallback, useEffect, useState } from "react";
import api, { errorMessage } from "../api/client";
import PostCard from "./PostCard";

// Loads posts for the given query params and handles paging + local updates.
export default function PostList({ params, prepend, empty }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const key = JSON.stringify(params);

  const load = useCallback(
    async (p) => {
      setLoading(true);
      try {
        const { data } = await api.get("/posts", { params: { ...JSON.parse(key), page: p } });
        setPosts((old) => (p === 1 ? data.posts : [...old, ...data.posts]));
        setHasMore(data.hasMore);
        setPage(p);
        setError("");
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
      }
    },
    [key]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  useEffect(() => {
    if (prepend) setPosts((old) => (old.some((p) => p._id === prepend._id) ? old : [prepend, ...old]));
  }, [prepend]);

  const update = (np) => setPosts((old) => old.map((p) => (p._id === np._id ? np : p)));
  const remove = (id) => setPosts((old) => old.filter((p) => p._id !== id));

  if (error && !posts.length)
    return (
      <div className="card empty">
        <p>{error}</p>
        <button className="btn btn-ghost" onClick={() => load(1)}>Try again</button>
      </div>
    );

  return (
    <div className="post-list">
      {posts.map((p) => (
        <PostCard key={p._id} post={p} onChange={update} onDelete={remove} />
      ))}

      {loading && (
        <div className="card skeleton">
          <div className="sk sk-circle" />
          <div className="sk sk-line" />
          <div className="sk sk-line short" />
        </div>
      )}

      {!loading && !posts.length && <div className="card empty">{empty}</div>}

      {hasMore && !loading && (
        <button className="btn btn-ghost btn-block" onClick={() => load(page + 1)}>Load more</button>
      )}
    </div>
  );
}
