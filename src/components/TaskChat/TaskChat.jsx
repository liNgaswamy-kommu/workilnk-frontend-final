import { useState, useEffect, useRef, useCallback } from "react";
import { sendMessage, getMessages } from "../../services/messageApi";
import "./TaskChat.css";

export default function TaskChat({ taskId, currentUserId, otherUserName, taskTitle, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState("");
  const [loading, setLoading]   = useState(true);
  const [sending, setSending]   = useState(false);
  const bottomRef               = useRef(null);
  const stompRef                = useRef(null);

  const load = useCallback(async () => {
    try {
      const data = await getMessages(taskId);
      setMessages(data || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [taskId]);

  useEffect(() => {
    load();

    // Subscribe to real-time messages via WebSocket
    const subscribe = () => {
      const SockJS = window.SockJS;
      const Stomp  = window.Stomp;
      if (!SockJS || !Stomp) return;

      const socket = new SockJS("http://localhost:8080/ws");
      const client = Stomp.over(socket);
      client.debug = () => {};

      client.connect({}, () => {
        client.subscribe(`/user/${currentUserId}/queue/messages`, (frame) => {
          const msg = JSON.parse(frame.body);
          if (msg.taskId === taskId) {
            setMessages(prev => [...prev, msg]);
          }
        });
      });

      stompRef.current = client;
    };

    if (window.SockJS && window.Stomp) {
      subscribe();
    } else if (!window.SockJS) {
      const s1 = document.createElement("script");
      s1.src = "https://cdnjs.cloudflare.com/ajax/libs/sockjs-client/1.6.1/sockjs.min.js";
      s1.onload = () => {
        const s2 = document.createElement("script");
        s2.src = "https://cdnjs.cloudflare.com/ajax/libs/stomp.js/2.3.3/stomp.min.js";
        s2.onload = subscribe;
        document.head.appendChild(s2);
      };
      document.head.appendChild(s1);
    }

    return () => { if (stompRef.current) stompRef.current.disconnect(); };
  }, [taskId, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    setSending(true);
    try {
      const msg = await sendMessage(taskId, input.trim());
      setMessages(prev => [...prev, msg]);
      setInput("");
    } catch(e) { console.error(e); }
    finally { setSending(false); }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const formatTime = (dt) => {
    const d = new Date(dt);
    return d.toLocaleTimeString("en-IN", { hour:"2-digit", minute:"2-digit", hour12:true });
  };

  const formatDate = (dt) => {
    const d = new Date(dt);
    const today = new Date();
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
    return d.toLocaleDateString("en-IN", { day:"numeric", month:"short" });
  };

  // Group messages by date
  const grouped = messages.reduce((acc, msg) => {
    const key = new Date(msg.sentAt).toDateString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(msg);
    return acc;
  }, {});

  return (
    <div className="chat-overlay" onClick={(e) => e.target.classList.contains("chat-overlay") && onClose()}>
      <div className="chat-panel">

        {/* Header */}
        <div className="chat-header">
          <div className="chat-header-info">
            <div className="chat-avatar">{otherUserName?.[0]?.toUpperCase()}</div>
            <div>
              <div className="chat-username">{otherUserName}</div>
              <div className="chat-taskname">📋 {taskTitle}</div>
            </div>
          </div>
          <button className="chat-close" onClick={onClose}>✕</button>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {loading && (
            <div className="chat-loading">Loading messages...</div>
          )}
          {!loading && messages.length === 0 && (
            <div className="chat-empty">
              <span>💬</span>
              <p>No messages yet. Say hello!</p>
            </div>
          )}
          {Object.entries(grouped).map(([dateKey, msgs]) => (
            <div key={dateKey}>
              <div className="chat-date-divider">
                <span>{formatDate(msgs[0].sentAt)}</span>
              </div>
              {msgs.map(msg => {
                const isMine = msg.senderId === currentUserId;
                return (
                  <div key={msg.id} className={`chat-bubble-wrap ${isMine ? "mine" : "theirs"}`}>
                    <div className={`chat-bubble ${isMine ? "bubble-mine" : "bubble-theirs"}`}>
                      <p>{msg.content}</p>
                      <span className="chat-time">{formatTime(msg.sentAt)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="chat-input-row">
          <textarea
            className="chat-input"
            placeholder="Type a message... (Enter to send)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
          />
          <button className="chat-send-btn" onClick={handleSend} disabled={sending || !input.trim()}>
            {sending ? "⏳" : "➤"}
          </button>
        </div>
      </div>
    </div>
  );
}