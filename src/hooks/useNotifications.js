// hooks/useNotifications.js
import { useState, useEffect, useCallback, useRef } from "react";
import { getNotifications, markAllRead } from "../services/notificationApi";

const BASE_URL = "http://localhost:8080";

export function useNotifications(userId) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const stompClient = useRef(null);
  const connected   = useRef(false);

  const load = useCallback(async () => {
    try {
      const data = await getNotifications();
      setNotifications(data || []);
      setUnreadCount((data || []).filter(n => !n.read).length);
    } catch(e) { console.error("Failed to load notifications", e); }
  }, []);

  // Connect WebSocket
  useEffect(() => {
    if (!userId) return;

    load();

    // Dynamically load SockJS + STOMP from CDN if not available
    const connect = () => {
      try {
        const SockJS = window.SockJS;
        const Stomp  = window.Stomp;
        if (!SockJS || !Stomp) return;

        const socket = new SockJS(`${BASE_URL}/ws`);
        const client = Stomp.over(socket);
        client.debug = () => {}; // silence logs

        client.connect({}, () => {
          connected.current = true;
          // Subscribe to personal queue
          client.subscribe(`/user/${userId}/queue/notifications`, (msg) => {
            const notification = JSON.parse(msg.body);
            setNotifications(prev => [notification, ...prev]);
            setUnreadCount(prev => prev + 1);
            // Show browser toast if page is not focused
            showToast(notification);
          });
        }, () => {
          connected.current = false;
        });

        stompClient.current = client;
      } catch(e) {
        console.warn("WebSocket connect failed", e);
      }
    };

    // Load scripts dynamically if not present
    if (!window.SockJS) {
      const s1 = document.createElement("script");
      s1.src = "https://cdnjs.cloudflare.com/ajax/libs/sockjs-client/1.6.1/sockjs.min.js";
      s1.onload = () => {
        if (!window.Stomp) {
          const s2 = document.createElement("script");
          s2.src = "https://cdnjs.cloudflare.com/ajax/libs/stomp.js/2.3.3/stomp.min.js";
          s2.onload = connect;
          document.head.appendChild(s2);
        } else connect();
      };
      document.head.appendChild(s1);
    } else {
      connect();
    }

    return () => {
      if (stompClient.current && connected.current) {
        stompClient.current.disconnect();
      }
    };
  }, [userId]);

  const markRead = useCallback(async () => {
    try {
      await markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch(e) { console.error(e); }
  }, []);

  return { notifications, unreadCount, markRead, reload: load };
}

function showToast(n) {
  // Simple DOM toast (no library needed)
  const el = document.createElement("div");
  el.style.cssText = `
    position:fixed; bottom:24px; right:24px; z-index:99999;
    background:#1c1c24; border:1px solid rgba(255,255,255,.12);
    border-left: 3px solid #e63232;
    color:#f4f4f6; padding:14px 18px; border-radius:12px;
    max-width:320px; font-family:'Plus Jakarta Sans',sans-serif;
    font-size:13px; box-shadow:0 8px 32px rgba(0,0,0,.5);
    animation: slideInRight .3s ease;
  `;
  el.innerHTML = `
    <div style="font-weight:700;margin-bottom:4px;">${n.title}</div>
    <div style="opacity:.8;">${n.message}</div>
  `;
  document.body.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .4s"; setTimeout(() => el.remove(), 400); }, 4000);
}