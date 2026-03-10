import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { getOpenTasks, getMyWorkerTasks, startTask, completeTask } from "../../services/taskApi";
import { applyForTask, withdrawApplication, workerBackOut, reapplyForTask } from "../../services/applicationApi";
import { formSuccess, formError } from "../../utils/alert";
import { useAuth } from "../../context/useAuth";
import TaskCategorySelect from "../../components/TaskCategorySelect/TaskCategorySelect";
import TaskChat from "../../components/TaskChat/TaskChat";
import "./BrowseTasks.css";

/* ── Priority symbol helper ── */
const PriorityBadge = ({ priority }) => {
  if (!priority) return null;
  const map = {
    HIGH:   { icon: "🔥", label: "High",   cls: "high"   },
    MEDIUM: { icon: "⚡", label: "Medium", cls: "medium" },
    LOW:    { icon: "🌿", label: "Low",    cls: "low"    },
  };
  const p = map[priority] || { icon: "•", label: priority, cls: "low" };
  return (
    <span className={`priority-badge ${p.cls}`}>
      {p.icon} {p.label}
    </span>
  );
};

/* ── Days info badge ── */
const DaysInfo = ({ startDate, endDate, numberOfDays }) => {
  if (!startDate || !endDate) return null;
  const isSame = startDate === endDate;
  if (isSame) return null;
  let days = numberOfDays;
  if (!days) {
    // Parse YYYY-MM-DD directly — avoid timezone shift with new Date()
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);
    const s = new Date(sy, sm - 1, sd);
    const e = new Date(ey, em - 1, ed);
    days = Math.round((e - s) / 86400000) + 1;
  }
  return <span className="days-badge">📆 {days} day{days > 1 ? "s" : ""}</span>;
};

/* ── Instant badge ── */
const InstantBadge = () => (
  <span className="instant-badge">⚡ Instant</span>
);

const TABS = [
  { key: "AVAILABLE",   label: "Available"   },
  { key: "APPLIED",     label: "Applied"     },
  { key: "ACCEPTED",    label: "Accepted"    },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "REJECTED",    label: "Rejected"    },
  { key: "CANCELLED",   label: "Cancelled"   },
  { key: "WITHDRAWN",   label: "Withdrawn"   },
  { key: "COMPLETED",   label: "Completed"   },
];

/* ── Apply Modal ── */
function ApplyModal({ task, onClose, onDone }) {
  const [bid, setBid]         = useState("");
  const [msg, setMsg]         = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const submit = async () => {
    setError("");
    if (!bid || isNaN(bid) || +bid <= 0) return setError("Please enter a valid bid amount");
    if (task.maxBudget && +bid > +task.maxBudget) return setError(`Bid cannot exceed ₹${task.maxBudget}`);
    try {
      setLoading(true);
      await applyForTask(task.id, { bidAmount: +bid, message: msg });
      formSuccess(task.instantTask ? "⚡ Instant task! You've been auto-assigned. Start now!" : "Application submitted! 🎉");
      onDone();
    } catch(e) { setError(e.message || "Failed to apply"); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box animate-slideUp" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Apply for Task</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="apply-task-info">
          <h3>{task.title}</h3>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", margin:"6px 0" }}>
            {task.category && <span className="task-category">{task.category}</span>}
            {task.priority && <PriorityBadge priority={task.priority} />}
            {task.instantTask && <InstantBadge />}
          </div>
          {task.instantTask && (
            <div className="instant-info-box">
              ⚡ <strong>Instant Task</strong> — First applicant is auto-assigned. Apply and start immediately!
            </div>
          )}
          <p className="apply-task-budget">💰 Budget: ₹{task.minBudget || 0} – ₹{task.maxBudget}</p>
          {task.toLocation && <p className="apply-task-budget">📍 {task.toLocation}</p>}
          {task.startDate === task.endDate ? (
            <p className="apply-task-budget">📅 {task.startDate}
              {task.startTime && ` · From ${task.startTime}`}
              {task.endTime && ` → ${task.endTime}`}
            </p>
          ) : (
            <p className="apply-task-budget">📅 {task.startDate} → {task.endDate}
              {" "}(<DaysInfo startDate={task.startDate} endDate={task.endDate} numberOfDays={task.numberOfDays} />)
            </p>
          )}
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <div className="field">
          <label className="field-label">Your Bid Amount (₹) *</label>
          <input className="form-input dark-input" type="number" placeholder={task.maxBudget ? `Max ₹${task.maxBudget}` : "Enter bid"} value={bid} onChange={e => setBid(e.target.value)} min="1" />
        </div>
        <div className="field">
          <label className="field-label">Message to Poster</label>
          <textarea className="form-input dark-input" rows="3" placeholder="Why are you the best for this task?" value={msg} onChange={e => setMsg(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button className="btn btn-red modal-submit" onClick={submit} disabled={loading}>
            {loading ? "Submitting..." : "Submit Application"}
          </button>
          <button className="btn btn-ghost modal-cancel" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ── Re-apply Modal ── */
function ReapplyModal({ task, onClose, onDone }) {
  const [bid, setBid]         = useState(task.bidAmount || "");
  const [msg, setMsg]         = useState(task.message || "");
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const attemptsLeft = 2 - (task.reapplyCount || 0);

  const submit = async () => {
    setError("");
    if (!bid || isNaN(bid) || +bid <= 0) return setError("Please enter a valid bid amount");
    if (task.maxBudget && +bid > +task.maxBudget) return setError(`Bid cannot exceed ₹${task.maxBudget}`);
    try {
      setLoading(true);
      await reapplyForTask(task.taskId, { bidAmount: +bid, message: msg });
      formSuccess("Re-applied successfully! 🎉");
      onDone();
    } catch(e) { setError(e.message || "Failed to re-apply"); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box animate-slideUp" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <span className="modal-title">Re-apply for Task</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="apply-task-info">
          <h3>{task.title}</h3>
          <p style={{ fontSize:12, color:"#fbbf24", marginTop:4 }}>⚠ {attemptsLeft} re-apply attempt{attemptsLeft !== 1 ? "s" : ""} remaining</p>
          <p className="apply-task-budget">💰 Budget: ₹{task.minBudget || 0} – ₹{task.maxBudget}</p>
          {task.toLocation && <p className="apply-task-budget">📍 {task.toLocation}</p>}
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <div className="field">
          <label className="field-label">Your Bid Amount (₹) *</label>
          <input className="form-input dark-input" type="number" placeholder={task.maxBudget ? `Max ₹${task.maxBudget}` : "Enter bid"} value={bid} onChange={e => setBid(e.target.value)} min="1" />
        </div>
        <div className="field">
          <label className="field-label">Message to Poster</label>
          <textarea className="form-input dark-input" rows="3" placeholder="Why are you the best for this task?" value={msg} onChange={e => setMsg(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button className="btn btn-red modal-submit" onClick={submit} disabled={loading}>
            {loading ? "Submitting..." : "Re-apply →"}
          </button>
          <button className="btn btn-ghost modal-cancel" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ── Main ── */
function BrowseTasks() {
  const location                      = useLocation();
  const [activeTab, setActiveTab]     = useState(location.state?.activeTab || "AVAILABLE");
  const [available, setAvailable]     = useState([]);
  const [myTasks,   setMyTasks]       = useState([]);
  const [loading,   setLoading]       = useState(true);
  const [applyTask, setApplyTask]     = useState(null);
  const [reapplyTask, setReapplyTask] = useState(null);
  const [chatTask, setChatTask]       = useState(null);
  const { user } = useAuth();

  // Filters
  const [filterCategory, setFilterCategory] = useState(location.state?.filterCategory || "");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterMinPrice, setFilterMinPrice] = useState("");
  const [filterMaxPrice, setFilterMaxPrice] = useState("");
  const [filterSearch,   setFilterSearch]   = useState("");
  const [showFilters,    setShowFilters]     = useState(false);

  // Location / radius filter
  const [workerLat,    setWorkerLat]    = useState(null);
  const [workerLng,    setWorkerLng]    = useState(null);
  const [radiusKm,     setRadiusKm]     = useState("");
  const [locLoading,   setLocLoading]   = useState(false);

  const detectLocation = () => {
    if (!navigator.geolocation) return;
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setWorkerLat(pos.coords.latitude); setWorkerLng(pos.coords.longitude); setLocLoading(false); },
      ()    => { setLocLoading(false); formError("Location access denied"); }
    );
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        category:  filterCategory || undefined,
        location:  filterLocation || undefined,
        minBudget: filterMinPrice || undefined,
        maxBudget: filterMaxPrice || undefined,
        search:    filterSearch   || undefined,
        workerLat: workerLat      || undefined,
        workerLng: workerLng      || undefined,
        radiusKm:  radiusKm       || undefined,
      };
      const [open, mine] = await Promise.all([getOpenTasks(params), getMyWorkerTasks()]);
      setAvailable(open || []);
      setMyTasks(mine || []);
    } catch(e) { console.error(e); }
    finally { setLoading(false); }
  }, [filterCategory, filterLocation, filterMinPrice, filterMaxPrice, filterSearch, workerLat, workerLng, radiusKm]);

  useEffect(() => { loadAll(); }, []);  // initial load

  useEffect(() => {
    if (location.state?.filterCategory) {
      setFilterCategory(location.state.filterCategory);
      setShowFilters(true);
    }
  }, [location.state]);

  const applyFilters = () => loadAll();

  const handleStart = async (taskId) => {
    const r = await Swal.fire({ title:"Start this task?", text:"Confirm that you're ready to begin.", icon:"question", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Start! 🚀", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try { await startTask(taskId); formSuccess("Task Started! 🚀"); loadAll(); }
    catch(e) { formError(e?.message || "Failed"); }
  };

  const handleWithdraw = async (taskId) => {
    const r = await Swal.fire({ title:"Withdraw application?", text:"You can reapply later.", icon:"warning", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Withdraw", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try { await withdrawApplication(taskId); formSuccess("Application withdrawn"); loadAll(); }
    catch(e) { formError(e?.message || "Failed"); }
  };

  const handleBackOut = async (taskId) => {
    const r = await Swal.fire({ title:"Back out of this task?", text:"Task will go back to open posting.", icon:"warning", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Back Out", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try { await workerBackOut(taskId); formSuccess("Backed out. Task is open again."); loadAll(); }
    catch(e) { formError(e?.message || "Failed"); }
  };

  const handleComplete = async (taskId) => {
    const r = await Swal.fire({ title:"Mark as Completed?", text:"Confirm that you finished this task.", icon:"question", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Complete! ✅", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try { await completeTask(taskId); formSuccess("Task Completed! 🎉"); loadAll(); }
    catch(e) { formError(e?.message || "Failed"); }
  };

  const clearFilters = () => {
    setFilterCategory(""); setFilterLocation(""); setFilterMinPrice(""); setFilterMaxPrice(""); setFilterSearch("");
    setRadiusKm(""); setWorkerLat(null); setWorkerLng(null);
    setTimeout(() => loadAll(), 0);
  };

  const hasFilters = filterCategory || filterLocation || filterMinPrice || filterMaxPrice || filterSearch || radiusKm;

  const getTabTasks = () => {
    switch(activeTab) {
      case "AVAILABLE":   return available;
      // Applied: only tasks that are still POSTED (not cancelled by poster)
      case "APPLIED":     return myTasks.filter(t => t.applicationStatus === "APPLIED" && t.taskStatus === "POSTED");
      case "ACCEPTED":    return myTasks.filter(t => t.applicationStatus === "ACCEPTED" && t.taskStatus === "ASSIGNED");
      case "IN_PROGRESS": return myTasks.filter(t => t.taskStatus === "IN_PROGRESS");
      case "REJECTED":    return myTasks.filter(t => t.applicationStatus === "REJECTED" && t.taskStatus !== "CANCELLED");
      // Cancelled: poster cancelled the task after worker applied
      case "CANCELLED":   return myTasks.filter(t => t.taskStatus === "CANCELLED" && t.applicationStatus !== "WITHDRAWN");
      // Withdrawn: worker themselves withdrew
      case "WITHDRAWN":   return myTasks.filter(t => t.applicationStatus === "WITHDRAWN");
      case "COMPLETED":   return myTasks.filter(t => t.taskStatus === "COMPLETED" || t.taskStatus === "PAID");
      default: return [];
    }
  };

  const getTabCount = (key) => {
    switch(key) {
      case "AVAILABLE":   return available.length;
      case "APPLIED":     return myTasks.filter(t => t.applicationStatus === "APPLIED" && t.taskStatus === "POSTED").length;
      case "ACCEPTED":    return myTasks.filter(t => t.applicationStatus === "ACCEPTED" && t.taskStatus === "ASSIGNED").length;
      case "IN_PROGRESS": return myTasks.filter(t => t.taskStatus === "IN_PROGRESS").length;
      case "REJECTED":    return myTasks.filter(t => t.applicationStatus === "REJECTED" && t.taskStatus !== "CANCELLED").length;
      case "CANCELLED":   return myTasks.filter(t => t.taskStatus === "CANCELLED" && t.applicationStatus !== "WITHDRAWN").length;
      case "WITHDRAWN":   return myTasks.filter(t => t.applicationStatus === "WITHDRAWN").length;
      case "COMPLETED":   return myTasks.filter(t => t.taskStatus === "COMPLETED" || t.taskStatus === "PAID").length;
      default: return 0;
    }
  };

  const tasks = getTabTasks();

  const isTodayTask = (task) => {
    if (!task.startDate) return false;
    const today = new Date().toISOString().split("T")[0];
    return task.startDate === today;
  };

  return (
    <div className="with-navbar">
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">Browse Tasks</h1>
            <p className="page-subtitle">Find tasks near you and apply instantly</p>
          </div>
        </div>

        {/* ── Filters Panel — always visible on AVAILABLE tab ── */}
        {activeTab === "AVAILABLE" && (
          <div className="filters-panel">
            <div className="filters-grid">
              <div className="filter-col">
                <label>Search</label>
                <input className="form-input dark-input" placeholder="Search tasks..." value={filterSearch} onChange={e => setFilterSearch(e.target.value)} />
              </div>
              <div className="filter-col">
                <label>Category</label>
                <TaskCategorySelect value={filterCategory} onChange={setFilterCategory} isDark placeholder="All categories" />
              </div>
              <div className="filter-col">
                <label>Location</label>
                <input className="form-input dark-input" placeholder="e.g. Hyderabad, Gachibowli" value={filterLocation} onChange={e => setFilterLocation(e.target.value)} />
              </div>
              <div className="filter-col">
                <label>Budget Range (₹)</label>
                <div style={{ display:"flex", gap:8 }}>
                  <input className="form-input dark-input" type="number" placeholder="Min" value={filterMinPrice} onChange={e => setFilterMinPrice(e.target.value)} style={{ flex:1 }} />
                  <input className="form-input dark-input" type="number" placeholder="Max" value={filterMaxPrice} onChange={e => setFilterMaxPrice(e.target.value)} style={{ flex:1 }} />
                </div>
              </div>
              <div className="filter-col" style={{ flex:"2", minWidth:320 }}>
                <label>Nearby (km radius)</label>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <select className="form-input dark-input" value={radiusKm} onChange={e => setRadiusKm(e.target.value)} style={{ flex:1, minWidth:120 }} disabled={!workerLat}>
                    <option value="">Any distance</option>
                    <option value="2">Within 2 km</option>
                    <option value="5">Within 5 km</option>
                    <option value="10">Within 10 km</option>
                    <option value="20">Within 20 km</option>
                    <option value="50">Within 50 km</option>
                  </select>
                  <button
                    style={{ flexShrink:0, height:40, padding:"0 12px", fontSize:12, border:"1px solid rgba(255,255,255,.2)", color: workerLat ? "#4ade80" : "#f4f4f6", background:"transparent", borderRadius:8, cursor:"pointer", whiteSpace:"nowrap" }}
                    onClick={detectLocation} disabled={locLoading}
                  >
                    {locLoading ? "⏳" : workerLat ? "📍 ✓" : "📍 My Location"}
                  </button>
                  <button className="btn btn-red" style={{ height:40, padding:"0 18px", whiteSpace:"nowrap", flexShrink:0 }} onClick={applyFilters}>Apply Filters</button>
                  {hasFilters && <button className="btn-clear-filters" onClick={clearFilters}>✕</button>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Tabs with counts ── */}
        <div className="tabs">
          {TABS.map(t => {
            const cnt = getTabCount(t.key);
            return (
              <button key={t.key} className={`tab ${activeTab === t.key ? "active" : ""}`} onClick={() => setActiveTab(t.key)}>
                {t.label}
                {cnt > 0 && <span className="tab-count">{cnt}</span>}
              </button>
            );
          })}
        </div>

        {loading && <div className="grid-auto">{[1,2,3,4].map(i => <div key={i} className="task-card skeleton" style={{ height:240 }} />)}</div>}

        {!loading && tasks.length === 0 && (
          <div className="no-tasks">
            <div className="no-tasks-icon">{activeTab === "AVAILABLE" ? "🔍" : "📭"}</div>
            <p>{activeTab === "AVAILABLE" ? (hasFilters ? "No tasks match your filters" : "No tasks available right now") : `No ${activeTab.toLowerCase().replace("_"," ")} tasks`}</p>
            {hasFilters && <button className="btn btn-ghost sm" style={{ marginTop:16 }} onClick={clearFilters}>Clear Filters</button>}
          </div>
        )}

        {/* ── Cards ── */}
        <div className="grid-auto">
          {tasks.map(task => {
            const taskId = task.taskId || task.id;
            const isSameDay = task.startDate === task.endDate;
            return (
              <div key={taskId} className="task-card animate-fadeIn">
                <div className="task-card-header">
                  <div style={{ flex:1, minWidth:0 }}>
                    <h3>{task.title}</h3>
                    <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginTop:4 }}>
                      <p className="task-category" style={{ margin:0 }}>{task.category || "General"}</p>
                      {task.instantTask && <InstantBadge />}
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:4, alignItems:"flex-end" }}>
                    {task.priority && <PriorityBadge priority={task.priority} />}
                    {task.applicationStatus && (
                      <span className={`badge badge-${task.applicationStatus.toLowerCase()}`}>{task.applicationStatus}</span>
                    )}
                  </div>
                </div>

                <div className="task-meta">
                  {task.fromLocation && <div className="task-meta-item"><span>📍</span><span>From: {task.fromLocation}</span></div>}
                  {task.toLocation   && <div className="task-meta-item"><span>📍</span><span>To: {task.toLocation}</span></div>}
                  <div className="task-meta-item"><span>💰</span><span>{task.minBudget && task.maxBudget ? `₹${task.minBudget} – ₹${task.maxBudget}` : "Negotiable"}</span></div>
                  {isSameDay ? (
                    <div className="task-meta-item">
                      <span>📅</span>
                      <span>
                        {task.startDate}
                        {task.startTime && ` · ${task.startTime}`}
                        {task.endTime && ` → ${task.endTime}`}
                        {task.completionTime && !task.endTime && ` · By ${task.completionTime}`}
                      </span>
                    </div>
                  ) : (
                    <div className="task-meta-item">
                      <span>📅</span>
                      <span>
                        {task.startDate} → {task.endDate}
                        {" "}<DaysInfo startDate={task.startDate} endDate={task.endDate} numberOfDays={task.numberOfDays} />
                      </span>
                    </div>
                  )}
                  {task.bidAmount && (
                    <div className="task-meta-item"><span>📝</span><span>Your bid: <strong style={{color:"#4ade80"}}>₹{task.bidAmount}</strong></span></div>
                  )}
                  {activeTab === "AVAILABLE" && task.applicantCount > 0 && (
                    <div className="task-meta-item"><span>👥</span><span>{task.applicantCount} applicant{task.applicantCount > 1 ? "s" : ""}</span></div>
                  )}
                </div>

                {task.postedByName && <p className="posted-by">Posted by {task.postedByName}</p>}

                <div className="task-card-actions">
                  {activeTab === "AVAILABLE" && (
                    <button className="btn btn-red w-full" style={{ height:42, fontSize:14 }} onClick={() => setApplyTask(task)}>
                      {task.instantTask ? "⚡ Apply & Start Now" : "Apply Now →"}
                    </button>
                  )}
                  {activeTab === "APPLIED" && (
                    <button className="btn-action cancel" style={{ flex:1 }} onClick={() => handleWithdraw(taskId)}>✕ Withdraw</button>
                  )}
                  {activeTab === "ACCEPTED" && (
                    <>
                      {isTodayTask(task) ? (
                        <button className="btn-action applicants" style={{ flex:1 }} onClick={() => handleStart(taskId)}>🚀 Start Task</button>
                      ) : (
                        <span style={{ flex:1, fontSize:12, color:"var(--text-muted)", alignSelf:"center" }}>📅 Can start on {task.startDate}</span>
                      )}
                      <button className="btn-action applicants" style={{ background:"rgba(96,165,250,.15)", color:"#60a5fa", border:"1px solid rgba(96,165,250,.25)" }} onClick={() => setChatTask(task)}>💬</button>
                      <button className="btn-action cancel" onClick={() => handleBackOut(taskId)}>✕ Back Out</button>
                    </>
                  )}
                  {activeTab === "IN_PROGRESS" && (
                    <>
                      <button className="btn-action applicants" style={{ flex:1 }} onClick={() => handleComplete(taskId)}>✅ Mark Complete</button>
                      <button className="btn-action applicants" style={{ background:"rgba(96,165,250,.15)", color:"#60a5fa", border:"1px solid rgba(96,165,250,.25)" }} onClick={() => setChatTask(task)}>💬</button>
                    </>
                  )}
                  {activeTab === "CANCELLED" && (
                    <span className="badge badge-cancelled" style={{ marginLeft:"auto" }}>🚫 Poster Cancelled</span>
                  )}
                  {activeTab === "WITHDRAWN" && (
                    task.taskStatus === "POSTED" && task.reapplyCount < 2 ? (
                      <button className="btn-action applicants" style={{ flex:1 }} onClick={() => setReapplyTask(task)}>
                        🔄 Re-apply ({2 - task.reapplyCount} left)
                      </button>
                    ) : (
                      <span style={{ background:"rgba(156,163,175,.1)", color:"#9ca3af", border:"1px solid rgba(156,163,175,.2)", borderRadius:8, padding:"6px 14px", fontSize:13, fontWeight:600, marginLeft:"auto" }}>
                        {task.reapplyCount >= 2 ? "↩ Max re-applies reached" : "↩ Task no longer open"}
                      </span>
                    )
                  )}
                  {activeTab === "COMPLETED" && (
                    <span className="badge badge-completed" style={{ marginLeft:"auto" }}>✅ Done</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {applyTask && <ApplyModal task={applyTask} onClose={() => setApplyTask(null)} onDone={() => { setApplyTask(null); loadAll(); }} />}
      {reapplyTask && <ReapplyModal task={reapplyTask} onClose={() => setReapplyTask(null)} onDone={() => { setReapplyTask(null); loadAll(); }} />}
      {chatTask && (
        <TaskChat
          taskId={chatTask.taskId}
          currentUserId={user?.id}
          otherUserName={chatTask.postedByName || "Poster"}
          taskTitle={chatTask.title}
          onClose={() => setChatTask(null)}
        />
      )}
    </div>
  );
}
export default BrowseTasks;