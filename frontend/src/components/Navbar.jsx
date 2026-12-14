import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Avatar from "./Avatar";
import logo from "../logo.svg";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const close = () => setOpen(false);
  const doLogout = () => {
    logout();
    close();
    navigate("/");
  };

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="brand" onClick={close}>
          <img src={logo} alt="" width="32" height="32" />
          <span>SocialHub</span>
        </Link>

        <button className="nav-toggle" aria-label="Menu" onClick={() => setOpen(!open)}>
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          {user ? (
            <>
              <NavLink to="/" end onClick={close}>Home</NavLink>
              <NavLink to="/explore" onClick={close}>Explore</NavLink>
              <NavLink to="/support" onClick={close}>Support</NavLink>
              <NavLink to={`/u/${user.username}`} className="nav-me" onClick={close}>
                <Avatar user={user} size={30} />
                <span>{user.name || user.username}</span>
              </NavLink>
              <button className="btn btn-ghost btn-sm" onClick={doLogout}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/support" onClick={close}>Support</NavLink>
              <NavLink to="/login" onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={close}>Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
