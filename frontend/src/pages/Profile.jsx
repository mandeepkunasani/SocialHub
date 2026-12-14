import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api, { errorMessage, uploadImage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { sameId } from "../utils";
import Avatar from "../components/Avatar";
import Composer from "../components/Composer";
import FollowButton from "../components/FollowButton";
import PostList from "../components/PostList";
import NotFound from "./NotFound";

export default function Profile() {
  const { username } = useParams();
  const { user: me, setUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [postCount, setPostCount] = useState(0);
  const [missing, setMissing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "" });
  const [fresh, setFresh] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setProfile(null);
    setMissing(false);
    setEditing(false);
    api
      .get(`/users/${username}`)
      .then(({ data }) => {
        setProfile(data.user);
        setPostCount(data.postCount);
      })
      .catch(() => setMissing(true));
  }, [username]);

  if (missing) return <NotFound text={`@${username} doesn't exist.`} />;
  if (!profile) return <div className="page-loader"><div className="spinner" /></div>;

  const isMe = sameId(me, profile);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put("/users/me", form);
      setUser(data.user);
      setProfile({ ...profile, ...data.user });
      setEditing(false);
      toast("Profile updated");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const changePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const profilePic = await uploadImage(file);
      const { data } = await api.put("/users/me", { profilePic });
      setUser(data.user);
      setProfile({ ...profile, profilePic });
      toast("Profile photo updated");
    } catch (err) {
      toast(errorMessage(err), "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <main className="profile-page">
      <section className="card profile-card">
        <div className="profile-cover" />
        <div className="profile-main">
          <div className="profile-avatar">
            <Avatar user={profile} size={120} />
            {isMe && (
              <label className="avatar-edit" title="Change photo">
                {uploading ? "…" : "📷"}
                <input type="file" accept="image/*" hidden onChange={changePhoto} />
              </label>
            )}
          </div>

          <div className="profile-actions">
            {isMe ? (
              <button
                className="btn btn-ghost"
                onClick={() => {
                  setForm({ name: profile.name || "", bio: profile.bio || "" });
                  setEditing(!editing);
                }}
              >
                {editing ? "Cancel" : "Edit profile"}
              </button>
            ) : (
              <FollowButton
                target={profile}
                onChange={(d) =>
                  setProfile((p) => ({
                    ...p,
                    followers: d.following
                      ? [...p.followers, me._id]
                      : p.followers.filter((id) => !sameId(id, me)),
                  }))
                }
              />
            )}
          </div>

          {editing ? (
            <form className="profile-form" onSubmit={saveProfile}>
              <label>
                Name
                <input value={form.name} maxLength={60} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Bio <span className="muted small">({form.bio.length}/160)</span>
                <textarea value={form.bio} maxLength={160} rows={3} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </label>
              <button className="btn btn-primary">Save changes</button>
            </form>
          ) : (
            <>
              <h1>{profile.name || profile.username}</h1>
              <p className="muted">@{profile.username}</p>
              {profile.bio && <p className="profile-bio">{profile.bio}</p>}
              <p className="muted small">
                📅 Joined {new Date(profile.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
              </p>
            </>
          )}

          <div className="profile-stats">
            <div><b>{postCount}</b><span>Posts</span></div>
            <div><b>{profile.followers.length}</b><span>Followers</span></div>
            <div><b>{profile.following.length}</b><span>Following</span></div>
          </div>
        </div>
      </section>

      <section className="feed">
        {isMe && (
          <Composer
            onCreated={(p) => {
              setFresh(p);
              setPostCount((c) => c + 1);
            }}
          />
        )}
        <h3 className="section-title">Posts</h3>
        <PostList
          params={{ author: profile._id }}
          prepend={fresh}
          empty={<p className="muted">{isMe ? "You haven't posted yet." : "No posts yet."}</p>}
        />
      </section>
    </main>
  );
}
