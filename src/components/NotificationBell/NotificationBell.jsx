import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../hooks/useNotifications";
import "./NotificationBell.css";

export default function NotificationBell({ userId }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  const { notifications, unreadCount, markRead } = useNotifications(userId);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpen = () => {
    setOpen(v => !v);
    if (!open && unreadCount > 0) markRead();
  };

  const handleClick = (n) => {
    setOpen(false);
    if (!n.relatedTaskId) return;

    // Poster notifications → My Posts page
    const posterTypes = ["TASK_POSTED", "NEW_APPLICATION", "TASK_COMPLETED", "DEADLINE_ALERT", "WORKER_BACKED_OUT", "APPLICATION_WITHDRAWN"];
    // Worker notifications → Browse Tasks with specific tab
    const workerTabMap = {
      "TASK_ASSIGNED":         "ACCEPTED",
      "APPLICATION_REJECTED":  "REJECTED",
      "PAYMENT_RELEASED":      "COMPLETED",
    };

    if (posterTypes.includes(n.type)) {
      // Poster → go to My Posts, applications page for new application
      if (n.type === "NEW_APPLICATION") {
        navigate(`/applications/${n.relatedTaskId}`);
      } else {
        navigate("/my-posts");
      }
    } else if (workerTabMap[n.type]) {
      // Worker → Browse Tasks with correct tab active
      navigate("/browse", { state: { activeTab: workerTabMap[n.type] } });
    } else {
      navigate("/browse");
    }
  };

  const typeIcon = (type) => {
    const m = {
      TASK_POSTED:           "🚀",
      NEW_APPLICATION:       "👥",
      TASK_ASSIGNED:         "✅",
      APPLICATION_REJECTED:  "❌",
      APPLICATION_WITHDRAWN: "↩",
      TASK_COMPLETED:        "🎉",
      DEADLINE_ALERT:        "⚠️",
      WORKER_BACKED_OUT:     "🔙",
      PAYMENT_RELEASED:      "💰",
    };
    return m[type] || "🔔";
  };

  const timeAgo = (dt) => {
    const diff = Date.now() - new Date(dt).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)  return "just now";
    if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h ago`;
    return `${Math.floor(h/24)}d ago`;
  };

  return (
    <div className="notif-bell-wrap" ref={ref}>
      <button className="notif-bell-btn" onClick={handleOpen}>
        🔔
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown animate-slideUp">
          <div className="notif-header">
            <span>Notifications</span>
            {unreadCount > 0 && <span className="notif-unread-label">{unreadCount} new</span>}
          </div>

          {notifications.length === 0 ? (
            <div className="notif-empty">
              <span>🔕</span>
              <p>No notifications yet</p>
            </div>
          ) : (
            <div className="notif-list">
              {notifications.slice(0, 30).map(n => (
                <div
                  key={n.id}
                  className={`notif-item ${!n.read ? "unread" : ""}`}
                  onClick={() => handleClick(n)}
                >
                  <span className="notif-icon">{typeIcon(n.type)}</span>
                  <div className="notif-content">
                    <div className="notif-title">{n.title}</div>
                    <div className="notif-msg">{n.message}</div>
                    <div className="notif-time">{timeAgo(n.createdAt)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}