import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { getPosterTasksByStatus, rejectTask, repostTask } from "../../services/taskApi";
import { createPaymentOrder, verifyPayment } from "../../services/paymentApi";
import { useAuth } from "../../context/useAuth";
import TaskChat from "../../components/TaskChat/TaskChat";
import "./MyPostedTasks.css";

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

const DaysInfo = ({ startDate, endDate, numberOfDays }) => {
  if (!startDate || !endDate || startDate === endDate) return null;
  const days = numberOfDays || (Math.round((new Date(endDate) - new Date(startDate)) / 86400000) + 1);
  return <span className="days-badge">📆 {days} day{days > 1 ? "s" : ""}</span>;
};

const TABS = [
  { key: "POSTED",      label: "Posted"      },
  { key: "ASSIGNED",    label: "Assigned"    },
  { key: "IN_PROGRESS", label: "In Progress" },
  { key: "COMPLETED",   label: "Completed"   },
  { key: "CANCELLED",   label: "Cancelled"   },
  { key: "PAID",        label: "Paid"        },
];

function MyPostedTasks() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [status,       setStatus]       = useState("POSTED");
  const [tasks,        setTasks]        = useState([]);
  const [tabCounts,    setTabCounts]    = useState({});
  const [loading,      setLoading]      = useState(false);
  const [payingTaskId, setPayingTaskId] = useState(null);
  const [search,       setSearch]       = useState("");
  const [chatTask,     setChatTask]     = useState(null);

  const load = async (s) => {
    try { setLoading(true); setTasks((await getPosterTasksByStatus(s)) || []); }
    catch { setTasks([]); }
    finally { setLoading(false); }
  };

  // Load counts for all tabs on mount
  const loadAllCounts = async () => {
    const results = {};
    await Promise.all(TABS.map(async (t) => {
      try {
        const data = await getPosterTasksByStatus(t.key);
        results[t.key] = (data || []).length;
      } catch { results[t.key] = 0; }
    }));
    setTabCounts(results);
  };

  useEffect(() => { load(status); loadAllCounts(); }, []);
  useEffect(() => { load(status); }, [status]);

  const filtered = tasks.filter(t =>
    !search || t.title?.toLowerCase().includes(search.toLowerCase()) ||
    t.toLocation?.toLowerCase().includes(search.toLowerCase()) ||
    t.category?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCancel = async (taskId) => {
    const r = await Swal.fire({ title:"Cancel this task?", text:"This cannot be undone.", icon:"warning", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Cancel Task", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try {
      await rejectTask(taskId);
      Swal.fire({ icon:"success", title:"Task Cancelled", timer:1500, showConfirmButton:false, background:"#1c1c24", color:"#f4f4f6" });
      load(status); loadAllCounts();
    } catch(e) { Swal.fire("Error", e?.message || "Failed", "error"); }
  };

  const handleRepost = async (taskId) => {
    const r = await Swal.fire({ title:"Re-post this task?", text:"Task will be listed as new posting.", icon:"question", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Re-post 🚀", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try {
      await repostTask(taskId);
      Swal.fire({ icon:"success", title:"Task Re-posted!", timer:1500, showConfirmButton:false, background:"#1c1c24", color:"#f4f4f6" });
      load(status); loadAllCounts();
    } catch(e) { Swal.fire("Error", e?.message || "Failed", "error"); }
  };

  const handlePay = async (task) => {
    const r = await Swal.fire({ title:`Pay Worker?`, html:`Release payment for <b>${task.title}</b>`, icon:"question", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Pay Now 💰", background:"#1c1c24", color:"#f4f4f6" });
    if (!r.isConfirmed) return;
    try {
      setPayingTaskId(task.id);
      const order = await createPaymentOrder(task.id);
      const options = {
        key: order.keyId, amount: order.amount * 100,
        currency: order.currency || "INR",
        name: "WorkiLnk", description: `Payment for: ${task.title}`,
        order_id: order.orderId,
        handler: async (response) => {
          try {
            await verifyPayment({ razorpayOrderId: response.razorpay_order_id, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature, taskId: task.id });
            Swal.fire({ icon:"success", title:"Payment Successful! 🎉", text:"Worker has been paid!", timer:2000, showConfirmButton:false, background:"#1c1c24", color:"#f4f4f6" });
            load(status); loadAllCounts();
          } catch(e) { Swal.fire("Error", e?.message || "Verification failed", "error"); }
        },
        theme: { color:"#e63232" },
        modal: { ondismiss: () => setPayingTaskId(null) },
      };
      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (r) => { Swal.fire("Payment Failed", r.error.description, "error"); setPayingTaskId(null); });
      rzp.open();
    } catch(e) { Swal.fire("Error", e?.message || "Failed to initiate payment", "error"); }
    finally { setPayingTaskId(null); }
  };

  return (
    <div className="with-navbar">
      <div className="page-wrap">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Posted Tasks</h1>
            <p className="page-subtitle">Manage your posted tasks and track applications</p>
          </div>
          <button className="btn btn-red" onClick={() => navigate("/post-task")}>+ Post New Task</button>
        </div>

        {/* Search */}
        <div style={{ marginBottom:20 }}>
          <input className="form-input dark-input" style={{ maxWidth:400 }} placeholder="🔍 Search by title, location, category..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Tabs with counts */}
        <div className="tabs">
          {TABS.map(t => {
            const cnt = tabCounts[t.key] || 0;
            return (
              <button key={t.key} className={`tab ${status === t.key ? "active" : ""}`}
                onClick={() => { setStatus(t.key); setSearch(""); }}>
                {t.label}
                {cnt > 0 && <span className="tab-count">{cnt}</span>}
              </button>
            );
          })}
        </div>

        {loading && <div className="grid-auto">{[1,2,3].map(i => <div key={i} className="task-card skeleton" style={{ height:220 }} />)}</div>}

        {!loading && filtered.length === 0 && (
          <div className="no-tasks">
            <div style={{ fontSize:48, marginBottom:12 }}>📋</div>
            <p>{search ? "No tasks match your search" : `No ${status.toLowerCase().replace("_"," ")} tasks found`}</p>
            {status === "POSTED" && !search && (
              <button className="btn btn-red sm" style={{ marginTop:16 }} onClick={() => navigate("/post-task")}>Post Your First Task</button>
            )}
          </div>
        )}

        <div className="grid-auto">
          {filtered.map(task => {
            const isSameDay = task.startDate === task.endDate;
            return (
              <div key={task.id} className="task-card">
                <div className="task-card-header">
                  <div style={{ flex:1, minWidth:0 }}>
                    <h3>{task.title}</h3>
                    <p className="task-category">{task.category || "General"}</p>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:4, alignItems:"flex-end" }}>
                    <PriorityBadge priority={task.priority} />
                    {task.instantTask && (
                      <span className="instant-badge">⚡ Instant</span>
                    )}
                  </div>
                </div>

                <div className="task-meta">
                  {task.fromLocation && <div className="task-meta-item"><span>📍</span><span>From: {task.fromLocation}</span></div>}
                  <div className="task-meta-item"><span>📍</span><span>To: {task.toLocation}</span></div>
                  <div className="task-meta-item"><span>💰</span><span>₹{task.minBudget || 0} – ₹{task.maxBudget}</span></div>
                  {isSameDay ? (
                    <div className="task-meta-item">
                      <span>📅</span>
                      <span>
                        {task.startDate}
                        {task.startTime && ` · ${task.startTime}`}
                        {task.endTime && ` → ${task.endTime}`}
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
                  {/* Applicant count on poster cards */}
                  {task.applicantCount !== undefined && task.applicantCount !== null && (
                    <div className="task-meta-item">
                      <span>👥</span>
                      <span><strong style={{ color:"#60a5fa" }}>{task.applicantCount}</strong> applicant{task.applicantCount !== 1 ? "s" : ""}</span>
                    </div>
                  )}
                  {/* Show assigned worker name in ASSIGNED tab */}
                  {status === "ASSIGNED" && task.assignedToName && (
                    <div className="task-meta-item">
                      <span>✅</span>
                      <span>Assigned to <strong style={{ color:"#4ade80" }}>{task.assignedToName}</strong></span>
                    </div>
                  )}
                </div>

                <div className="task-card-actions">
                  {task.status === "POSTED" && (
                    <>
                      <button className="btn-action applicants" onClick={() => navigate(`/applications/${task.id}`, { state:{ task } })}>
                        👥 Applicants{task.applicantCount > 0 ? ` (${task.applicantCount})` : ""}
                      </button>
                      <button className="btn-action edit" onClick={() => navigate("/post-task", { state:{ task } })}>✏️ Edit</button>
                      <button className="btn-action cancel" onClick={() => handleCancel(task.id)}>✕ Cancel</button>
                    </>
                  )}
                  {task.status === "ASSIGNED" && (
                    <>
                      <button className="btn-action applicants" style={{ flex:1 }} onClick={() => setChatTask(task)}>
                        💬 Message Worker
                      </button>
                      <span className="badge badge-assigned">Assigned ✓</span>
                    </>
                  )}
                  {task.status === "IN_PROGRESS" && (
                    <>
                      <button className="btn-action applicants" style={{ flex:1 }} onClick={() => setChatTask(task)}>
                        💬 Message Worker
                      </button>
                      <span className="badge badge-in-progress">In Progress</span>
                    </>
                  )}
                  {task.status === "COMPLETED" && (
                    <button className="btn-action applicants" style={{ flex:1 }} disabled={payingTaskId === task.id} onClick={() => handlePay(task)}>
                      {payingTaskId === task.id ? "Processing..." : "💰 Pay Worker"}
                    </button>
                  )}
                  {task.status === "PAID" && (
                    <span style={{ background:"rgba(74,222,128,.15)", color:"#4ade80", border:"1px solid rgba(74,222,128,.3)", borderRadius:8, padding:"6px 14px", fontSize:13, fontWeight:600, marginLeft:"auto" }}>✅ Payment Done</span>
                  )}
                  {task.status === "CANCELLED" && (
                    <button className="btn-action applicants" style={{ flex:1 }} onClick={() => handleRepost(task.id)}>
                      🔄 Re-post Task
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Task Chat Modal ── */}
      {chatTask && (
        <TaskChat
          taskId={chatTask.id}
          currentUserId={user?.id}
          otherUserName={chatTask.assignedToName || "Worker"}
          taskTitle={chatTask.title}
          onClose={() => setChatTask(null)}
        />
      )}
    </div>
  );
}
export default MyPostedTasks;