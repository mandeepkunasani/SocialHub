const COLORS = ["#6366f1", "#ec4899", "#14b8a6", "#f59e0b", "#8b5cf6", "#0ea5e9", "#ef4444"];

export default function Avatar({ user, size = 40 }) {
  const label = user?.name || user?.username || "?";
  const color = COLORS[(user?.username || "").length % COLORS.length];
  const style = { width: size, height: size, fontSize: size * 0.42 };

  if (user?.profilePic) {
    return <img className="avatar" src={user.profilePic} alt={label} style={style} />;
  }
  return (
    <span className="avatar avatar-letter" style={{ ...style, background: color }} aria-label={label}>
      {label.charAt(0).toUpperCase()}
    </span>
  );
}
