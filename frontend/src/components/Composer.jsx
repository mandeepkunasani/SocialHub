import { useRef, useState } from "react";
import api, { errorMessage, uploadImage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Avatar from "./Avatar";

const MAX = 2000;

export default function Composer({ onCreated }) {
  const { user } = useAuth();
  const toast = useToast();
  const [content, setContent] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return toast("Image must be 5 MB or smaller.", "error");
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const clearImage = () => {
    setFile(null);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !file) return;
    setBusy(true);
    try {
      const image = file ? await uploadImage(file) : "";
      const { data } = await api.post("/posts", { content, image });
      setContent("");
      clearImage();
      onCreated?.(data.post);
      toast("Posted!");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="card composer" onSubmit={submit}>
      <div className="composer-row">
        <Avatar user={user} size={44} />
        <textarea
          placeholder={`What's on your mind, ${user.name?.split(" ")[0] || user.username}?`}
          value={content}
          maxLength={MAX}
          rows={content.split("\n").length > 2 ? 5 : 3}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      {preview && (
        <div className="composer-preview">
          <img src={preview} alt="Selected" />
          <button type="button" className="icon-btn remove" onClick={clearImage} aria-label="Remove image">✕</button>
        </div>
      )}

      <div className="composer-actions">
        <label className="btn btn-ghost btn-sm">
          🖼️ Photo
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        </label>
        <span className="muted small">{content.length}/{MAX}</span>
        <button className="btn btn-primary" disabled={busy || (!content.trim() && !file)}>
          {busy ? "Posting…" : "Post"}
        </button>
      </div>
    </form>
  );
}
