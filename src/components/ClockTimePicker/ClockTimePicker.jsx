import { useState, useRef, useEffect } from "react";
import "./ClockTimePicker.css";

export default function ClockTimePicker({ value, onChange, onClose }) {

  /* ── parse initial value or use current time ─────────── */
  const parse = (v) => {
    const now = new Date();
    const nowH24 = now.getHours(); // 0–23, e.g. 14 = 2 PM

    if (!v) {
      const m  = now.getMinutes();
      const ap = nowH24 >= 12 ? "PM" : "AM";
      const h  = nowH24 % 12 || 12;
      return { hour: h, minute: m, ampm: ap };
    }

    const match = v.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) {
      const m  = now.getMinutes();
      const ap = nowH24 >= 12 ? "PM" : "AM";
      const h  = nowH24 % 12 || 12;
      return { hour: h, minute: m, ampm: ap };
    }
    return { hour: parseInt(match[1]), minute: parseInt(match[2]), ampm: match[3].toUpperCase() };
  };

  const init = parse(value);
  const [hour,   setHour]   = useState(init.hour);
  const [minute, setMinute] = useState(init.minute);
  const [ampm,   setAmpm]   = useState(init.ampm);
  const [view,   setView]   = useState("hour");

  /* ── smart AM/PM: when user picks an hour, auto-set AM/PM ── */
  const nowH24 = new Date().getHours(); // current 24h hour

  const pickHour = (h12) => {
    setHour(h12);
    // h12 in AM  → 24h = h12 (1–11) or 0 (12)
    // h12 in PM  → 24h = h12 + 12 (1–11) or 12 (12)
    // Logic: if the AM version of h12 is already past, force PM
    const amH24 = h12 === 12 ? 0 : h12;   // what this hour would be in AM
    const pmH24 = h12 === 12 ? 12 : h12 + 12; // what it would be in PM
    if (amH24 < nowH24 && pmH24 >= nowH24) {
      setAmpm("PM"); // AM already passed, PM is upcoming
    } else if (pmH24 < nowH24) {
      setAmpm("AM"); // both passed (tomorrow), default AM
    } else {
      setAmpm("AM"); // AM is still upcoming
    }
  };

  /* ── clock face ref & drag ───────────────────────────── */
  const faceRef  = useRef(null);
  const dragging = useRef(false);

  const angleFromEvent = (e) => {
    const rect = faceRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = clientX - cx;
    const dy = clientY - cy;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;
    return angle;
  };

  const applyAngle = (angle) => {
    if (view === "hour") {
      const h = Math.round(angle / 30) % 12 || 12;
      setHour(h);
    } else {
      const m = Math.round(angle / 6) % 60;
      setMinute(m);
    }
  };

  const onMouseDown = (e) => {
    dragging.current = true;
    applyAngle(angleFromEvent(e));
  };

  const onMouseMove = (e) => {
    if (!dragging.current) return;
    applyAngle(angleFromEvent(e));
  };

  const onMouseUp = (e) => {
    if (!dragging.current) return;
    dragging.current = false;
    const angle = angleFromEvent(e);
    if (view === "hour") {
      const h = Math.round(angle / 30) % 12 || 12;
      pickHour(h); // smart AM/PM on final pick
      setView("minute");
    } else {
      const m = Math.round(angle / 6) % 60;
      setMinute(m);
    }
  };

  const onTouchStart = (e) => { dragging.current = true; applyAngle(angleFromEvent(e)); };
  const onTouchMove  = (e) => { if (dragging.current) applyAngle(angleFromEvent(e)); };
  const onTouchEnd   = () => {
    if (!dragging.current) return;
    dragging.current = false;
    if (view === "hour") {
      pickHour(hour);
      setView("minute");
    }
  };

  /* release drag outside face */
  useEffect(() => {
    const up = () => { dragging.current = false; };
    window.addEventListener("mouseup", up);
    return () => window.removeEventListener("mouseup", up);
  }, []);

  /* ── needle angle ────────────────────────────────────── */
  const handAngle = view === "hour" ? (hour % 12) * 30 : minute * 6;

  /* ── tick marks ──────────────────────────────────────── */
  const hourTicks   = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const minuteTicks = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
  const ticks = view === "hour" ? hourTicks : minuteTicks;

  /* ── render ──────────────────────────────────────────── */
  return (
    <div className="ctp-backdrop" onClick={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="ctp-card">
        <p className="ctp-title">Set Time</p>

        {/* display row */}
        <div className="ctp-display">
          <button type="button" className={`ctp-seg ${view === "hour" ? "active" : ""}`} onClick={() => setView("hour")}>
            {String(hour).padStart(2, "0")}
          </button>
          <span className="ctp-colon">:</span>
          <button type="button" className={`ctp-seg ${view === "minute" ? "active" : ""}`} onClick={() => setView("minute")}>
            {String(minute).padStart(2, "0")}
          </button>

          <div className="ctp-ampm-col">
            {["AM", "PM"].map((a) => (
              <button type="button" key={a} className={`ctp-ampm-btn ${ampm === a ? "active" : ""}`} onClick={() => setAmpm(a)}>
                {a}
              </button>
            ))}
          </div>
        </div>

        {/* clock face */}
        <div
          className="ctp-face"
          ref={faceRef}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
        >
          <div className="ctp-center-dot" />
          <div className="ctp-hand" style={{ transform: `rotate(${handAngle}deg)` }} />

          {ticks.map((tick, i) => {
            const deg = i * 30;
            const rad = ((deg - 90) * Math.PI) / 180;
            const r = 38;
            const x = 50 + r * Math.cos(rad);
            const y = 50 + r * Math.sin(rad);
            const isActive = view === "hour" ? tick === hour : tick === minute;
            return (
              <span
                key={i}
                className={`ctp-tick ${isActive ? "active" : ""}`}
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                {view === "minute" ? String(tick).padStart(2, "0") : tick}
              </span>
            );
          })}
        </div>

        {/* actions */}
        <div className="ctp-actions">
          <button type="button" className="ctp-cancel" onClick={() => onClose?.()}>Cancel</button>
          <button type="button" className="ctp-ok" onClick={() => {
            onChange(`${String(hour).padStart(2,"0")}:${String(minute).padStart(2,"0")} ${ampm}`);
            onClose?.();
          }}>
            Set Time
          </button>
        </div>
      </div>
    </div>
  );
}