import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import defaultAvatar from "../../assets/default-avatar.png";
import { confirmLogout, formSuccess } from "../../utils/alert";
import NotificationBell from "../NotificationBell/NotificationBell";
import "./Navbar.css";

function Navbar() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  if (loading) return null;

  const isActive = (path) => location.pathname === path;

  const handleLogout = async () => {
    const ok = await confirmLogout();
    if (ok) {
      logout();
      formSuccess("See you soon! 👋");
      setTimeout(() => navigate("/"), 800);
    }
  };

  return (
    <nav className="wl-nav">
      <div className="wl-nav-inner">

        {/* LOGO — chain SVG icon + text */}
        <Link className="wl-logo" to="/">
          <div className="wl-logo-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" stroke="#e63232" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="wl-logo-text">
            <span className="logo-worki">Worki</span><span className="logo-lnk">Lnk</span>
          </span>
        </Link>

        {/* DESKTOP LINKS */}
        {user && (
          <div className="wl-nav-links">
            <Link className={`nav-link ${isActive("/browse") ? "active" : ""}`} to="/browse">Browse Tasks</Link>
            <Link className={`nav-link ${isActive("/my-posts") ? "active" : ""}`} to="/my-posts">My Posts</Link>
            <Link className={`nav-link ${isActive("/post-task") ? "active" : ""}`} to="/post-task">+ Post Task</Link>
          </div>
        )}

        {/* RIGHT SECTION */}
        <div className="wl-nav-right">
          {!user ? (
            <>
              <Link className="btn btn-ghost sm" to="/login">Sign In</Link>
              <Link className="btn btn-red sm" to="/signup">Get Started</Link>
            </>
          ) : (
            <>
              <NotificationBell userId={user.id} />
              <button className="logout-btn" onClick={handleLogout}>Logout</button>
              <img
                src={user.profilePic || defaultAvatar}
                alt="profile"
                className="wl-avatar"
                onClick={() => navigate("/profile")}
              />
            </>
          )}

          {/* MOBILE HAMBURGER */}
          <button className={`hamburger ${menuOpen ? "open" : ""}`} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      {menuOpen && (
        <div className="mobile-menu" onClick={() => setMenuOpen(false)}>
          {user ? (
            <>
              <Link className="mobile-link" to="/browse">Browse Tasks</Link>
              <Link className="mobile-link" to="/my-posts">My Posts</Link>
              <Link className="mobile-link highlight" to="/post-task">+ Post Task</Link>
              <Link className="mobile-link" to="/profile">Profile</Link>
              <button className="mobile-link danger" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link className="mobile-link" to="/login">Sign In</Link>
              <Link className="mobile-link highlight" to="/signup">Get Started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;