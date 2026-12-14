import { useState } from "react";
import api, { errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { sameId } from "../utils";

export default function FollowButton({ target, onChange, small }) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  if (!user || sameId(user, target)) return null;

  const following = user.following.some((id) => sameId(id, target));

  const toggle = async () => {
    setBusy(true);
    try {
      const { data } = await api.put(`/users/${target._id}/follow`);
      setUser(data.me);
      onChange?.(data);
      toast(data.following ? `Following @${target.username}` : `Unfollowed @${target.username}`);
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      className={`btn ${following ? "btn-ghost" : "btn-primary"} ${small ? "btn-sm" : ""}`}
      onClick={toggle}
      disabled={busy}
    >
      {following ? "Following ✓" : "Follow"}
    </button>
  );
}
