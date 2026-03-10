import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import Swal from "sweetalert2";
import { getApplicationsByTask, acceptApplication, rejectApplication } from "../../services/applicationApi";
import { getTaskById } from "../../services/taskApi";
import "./TaskApplications.css";

function TaskApplications() {
  const { taskId } = useParams();
  const navigate   = useNavigate();
  const { state }  = useLocation();
  const [task, setTask]       = useState(state?.task || null);
  const [apps, setApps]       = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [appsData, taskData] = await Promise.all([
        getApplicationsByTask(taskId),
        task ? Promise.resolve(task) : getTaskById(taskId),
      ]);
      setApps(appsData || []);
      if (!task && taskData) setTask(taskData);
    }
    catch { setApps([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (!taskId) { navigate("/my-posts"); return; } load(); }, [taskId]);

  const alreadyAccepted = apps.some(a => a.status === "ACCEPTED");

  const handleAccept = async (appId) => {
    const r = await Swal.fire({ title:"Accept this applicant?", text:"Other applications will be automatically rejected.", icon:"question", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Accept" });
    if (!r.isConfirmed) return;
    try { await acceptApplication(taskId, appId); Swal.fire({ icon:"success", title:"Worker Accepted! ✅", timer:1800, showConfirmButton:false }); load(); }
    catch(e) { Swal.fire("Error", e?.message||"Failed","error"); }
  };

  const handleReject = async (appId) => {
    const r = await Swal.fire({ title:"Reject this application?", icon:"warning", showCancelButton:true, confirmButtonColor:"#e63232", confirmButtonText:"Yes, Reject" });
    if (!r.isConfirmed) return;
    try { await rejectApplication(appId); Swal.fire({ icon:"info", title:"Rejected", timer:1500, showConfirmButton:false }); load(); }
    catch(e) { Swal.fire("Error", e?.message||"Failed","error"); }
  };

  return (
    <div className="with-navbar">
      <div className="page-wrap">

        {/* ── Back + Header ── */}
        <div className="page-header">
          <div>
            <button className="back-btn" onClick={() => navigate("/my-posts")}>
              ← Back to My Posts
            </button>
            <h1 className="page-title">Applications</h1>
            <p className="page-subtitle">
              {apps.length} application{apps.length !== 1 ? "s" : ""} received
            </p>
          </div>
        </div>

        {/* ── Task Info Banner ── */}
        {task && (
          <div className="task-info-banner">
            <div className="task-info-banner-title">
              <p>Task</p>
              <p>{task.title}</p>
            </div>
            <div className="task-info-divider" />
            <div className="task-info-item">
              <p>📍 From</p>
              <p>{task.fromLocation || "—"}</p>
            </div>
            <div className="task-info-item">
              <p>📍 To</p>
              <p>{task.toLocation}</p>
            </div>
            <div className="task-info-item">
              <p>💰 Budget</p>
              <p>₹{task.minBudget} – ₹{task.maxBudget}</p>
            </div>
            <div className="task-info-item">
              <p>📅 Date</p>
              <p>{task.startDate} → {task.endDate}</p>
            </div>
          </div>
        )}

        {/* ── Loading Skeletons ── */}
        {loading && (
          <div className="grid-auto">
            {[1,2,3].map(i => <div key={i} className="task-card skeleton" style={{ height:180 }} />)}
          </div>
        )}

        {/* ── Empty State ── */}
        {!loading && apps.length === 0 && (
          <div className="no-tasks">
            <div className="no-tasks-icon">📭</div>
            <p>No applications yet. Share your task to get more reach!</p>
          </div>
        )}

        {/* ── Application Cards ── */}
        <div className="grid-auto">
          {apps.map(app => (
            <div key={app.applicationId} className="task-card animate-fadeIn">

              {/* Name + Bid + Status */}
              <div className="task-card-header">
                <div className="applicant-identity">
                  <div className="applicant-avatar">
                    {app.workerName?.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3>{app.workerName}</h3>
                    <p className="applicant-bid">
                      Bid: <strong>₹{app.bidAmount}</strong>
                    </p>

                  </div>
                </div>
                <span className={`badge badge-${app.status?.toLowerCase()}`}>{app.status}</span>
              </div>

              {/* Message */}
              {app.message && (
                <div className="applicant-message">
                  <p>"{app.message}"</p>
                </div>
              )}

              {/* Action Buttons */}
              {app.status === "APPLIED" && !alreadyAccepted && (
                <div className="app-actions">
                  <button className="btn-action applicants" onClick={() => handleAccept(app.applicationId)}>
                    ✅ Accept
                  </button>
                  <button className="btn-action cancel" onClick={() => handleReject(app.applicationId)}>
                    ✕ Reject
                  </button>
                </div>
              )}

            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
export default TaskApplications;