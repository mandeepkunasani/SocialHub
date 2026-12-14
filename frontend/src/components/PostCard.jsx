import { useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { sameId, timeAgo } from "../utils";
import Avatar from "./Avatar";

export default function PostCard({ post, onChange, onDelete }) {
  const { user } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(post.content);
  const [comment, setComment] = useState("");
  const [showComments, setShowComments] = useState(post.comments.length > 0 && post.comments.length <= 2);
  const [menu, setMenu] = useState(false);

  const author = post.author || { username: "deleted" };
  const mine = user && sameId(author, user);
  const liked = user && post.likes.some((id) => sameId(id, user));

  const like = async () => {
    // optimistic update
    const likes = liked ? post.likes.filter((id) => !sameId(id, user)) : [...post.likes, user._id];
    onChange({ ...post, likes });
    try {
      const { data } = await api.put(`/posts/${post._id}/like`);
      onChange({ ...post, likes: data.likes });
    } catch (err) {
      onChange(post);
      toast(errorMessage(err), "error");
    }
  };

  const saveEdit = async () => {
    try {
      const { data } = await api.put(`/posts/${post._id}`, { content: draft });
      onChange(data.post);
      setEditing(false);
      toast("Post updated");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const remove = async () => {
    setMenu(false);
    if (!window.confirm("Delete this post? This can't be undone.")) return;
    try {
      await api.delete(`/posts/${post._id}`);
      onDelete(post._id);
      toast("Post deleted");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const addComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    try {
      const { data } = await api.post(`/posts/${post._id}/comments`, { text: comment });
      onChange(data.post);
      setComment("");
      setShowComments(true);
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const deleteComment = async (cid) => {
    try {
      const { data } = await api.delete(`/posts/${post._id}/comments/${cid}`);
      onChange(data.post);
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/u/${author.username}`;
    try {
      if (navigator.share) await navigator.share({ title: "SocialHub", text: post.content, url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <article className="card post">
      <header className="post-head">
        <Link to={`/u/${author.username}`} className="post-author">
          <Avatar user={author} size={44} />
          <div>
            <strong>{author.name || author.username}</strong>
            <span className="muted small">
              @{author.username} · {timeAgo(post.createdAt)}
              {post.edited && " · edited"}
            </span>
          </div>
        </Link>

        {mine && (
          <div className="menu-wrap">
            <button className="icon-btn" aria-label="Post options" onClick={() => setMenu(!menu)}>⋯</button>
            {menu && (
              <div className="menu" onMouseLeave={() => setMenu(false)}>
                <button onClick={() => { setEditing(true); setDraft(post.content); setMenu(false); }}>✏️ Edit</button>
                <button className="danger" onClick={remove}>🗑️ Delete</button>
              </div>
            )}
          </div>
        )}
      </header>

      {editing ? (
        <div className="post-edit">
          <textarea value={draft} rows={3} maxLength={2000} onChange={(e) => setDraft(e.target.value)} />
          <div className="row-end">
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={saveEdit}>Save</button>
          </div>
        </div>
      ) : (
        post.content && <p className="post-text">{post.content}</p>
      )}

      {post.image && <img className="post-image" src={post.image} alt="" loading="lazy" />}

      <div className="post-stats muted small">
        <span>{post.likes.length} {post.likes.length === 1 ? "like" : "likes"}</span>
        <button className="link-btn" onClick={() => setShowComments(!showComments)}>
          {post.comments.length} {post.comments.length === 1 ? "comment" : "comments"}
        </button>
      </div>

      <div className="post-actions">
        <button className={`action ${liked ? "liked" : ""}`} onClick={like}>
          {liked ? "❤️" : "🤍"} Like
        </button>
        <button className="action" onClick={() => setShowComments(true)}>💬 Comment</button>
        <button className="action" onClick={share}>↗️ Share</button>
      </div>

      {showComments && (
        <div className="comments">
          {post.comments.map((c) => (
            <div key={c._id} className="comment">
              <Avatar user={c.user} size={30} />
              <div className="comment-bubble">
                <Link to={`/u/${c.user?.username}`}><strong>{c.user?.name || c.user?.username}</strong></Link>
                <p>{c.text}</p>
                <span className="muted small">
                  {timeAgo(c.createdAt)}
                  {(mine || sameId(c.user, user)) && (
                    <button className="link-btn danger" onClick={() => deleteComment(c._id)}> · Delete</button>
                  )}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <form className="comment-form" onSubmit={addComment}>
        <Avatar user={user} size={30} />
        <input
          placeholder="Write a comment…"
          value={comment}
          maxLength={500}
          onChange={(e) => setComment(e.target.value)}
        />
        <button className="btn btn-primary btn-sm" disabled={!comment.trim()}>Send</button>
      </form>
    </article>
  );
}
