import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Select from "react-select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { createTask, updateTask, deleteTask } from "../../services/taskApi";
import { formSuccess, confirmDelete } from "../../utils/alert";
import TaskCategorySelect from "../../components/TaskCategorySelect/TaskCategorySelect";
import OSMLocationInput from "../../components/OSMLocationInput/OSMLocationInput";
import ClockTimePicker from "../../components/ClockTimePicker/ClockTimePicker";
import "./PostTask.css";

// Fix timezone issue: toISOString() UTC convert chestundi → IST lo -1 day avutundi
// Local date ni YYYY-MM-DD format lo correct ga send cheyyatam
const formatLocalDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const PRIORITY_OPTIONS = [
  { value:"HIGH",   label:"High Priority",   desc:"Urgent, needed ASAP" },
  { value:"MEDIUM", label:"Medium Priority",  desc:"Normal timeline" },
  { value:"LOW",    label:"Low Priority",     desc:"Flexible schedule" },
];

const priorityStyles = {
  control: (base, state) => ({
    ...base, height:48, minHeight:48,
    background:"#f9fafb", border: state.isFocused ? "1.5px solid #e63232" : "1.5px solid #d1d5db",
    borderRadius:12, boxShadow: state.isFocused ? "0 0 0 3px rgba(230,50,50,0.12)" : "none",
    cursor:"pointer", fontFamily:"'Plus Jakarta Sans',sans-serif",
    "&:hover":{ borderColor:"#9ca3af", background:"#fff" }
  }),
  singleValue: (b) => ({ ...b, color:"#111117", fontSize:14, fontFamily:"'Plus Jakarta Sans',sans-serif" }),
  placeholder: (b) => ({ ...b, color:"#9ca3af", fontSize:14 }),
  menu: (b) => ({ ...b, borderRadius:16, border:"1.5px solid #d1d5db", boxShadow:"0 12px 40px rgba(0,0,0,.15)", zIndex:9999, fontFamily:"'Plus Jakarta Sans',sans-serif" }),
  option: (b, s) => ({ ...b, fontSize:14, padding:"10px 16px", cursor:"pointer", background: s.isSelected ? "#e63232" : s.isFocused ? "#fff0f0" : "transparent", color: s.isSelected ? "#fff" : "#111117" }),
  indicatorSeparator: () => ({ display:"none" }),
};

// ✅ PostTask బయట — fix for focus loss bug
const Field = ({ label, error, required, children }) => (
  <div className="form-col">
    {label && <label>{label}{required && <span className="required">*</span>}</label>}
    {children}
    {error && <span className="field-error">⚠ {error}</span>}
  </div>
);

// ✅ Today = red, past = grey disabled look
const getDayClass = (date) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  if (d.getTime() === today.getTime()) return "dp-today";
  if (d < today) return "dp-past";
  return "";
};

function PostTask() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const editing   = location.state?.task;
  const [showClock, setShowClock]           = useState(false);
  const [showStartClock, setShowStartClock] = useState(false);
  const [showEndClock,   setShowEndClock]   = useState(false);

  const [form, setForm] = useState({
    title:        editing?.title        || "",
    description:  editing?.description  || "",
    category:     editing?.category     || "",
    priority:     editing?.priority     || "MEDIUM",
    fromLocation: editing?.fromLocation || "",
    toLocation:   editing?.toLocation   || "",
    toLat:        editing?.toLat        || null,
    toLng:        editing?.toLng        || null,
    minBudget:    editing?.minBudget    || "",
    maxBudget:    editing?.maxBudget    || "",
    startDate:    editing?.startDate    ? new Date(editing.startDate) : null,
    endDate:      editing?.endDate      ? new Date(editing.endDate)   : null,
    startTime:    editing?.startTime    || "",
    endTime:      editing?.endTime      || "",
    instantTask:  editing?.instantTask  || false,
    details:      { completionTime: editing?.details?.completionTime || "" },
  });

  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k, v) => { setForm(f => ({ ...f, [k]:v })); setErrors(e => ({ ...e, [k]:"" })); };

  const isSameDay = form.startDate && form.endDate &&
    form.startDate.toDateString() === form.endDate.toDateString();

  const validate = () => {
    const e = {};
    if (!form.title.trim())       e.title       = "Task title is required";
    if (!form.toLocation)         e.toLocation  = "Work location is required";
    if (!form.maxBudget)          e.maxBudget   = "Max budget is required";
    else if (+form.maxBudget < 1) e.maxBudget   = "Budget must be at least ₹1";
    if (form.minBudget && +form.minBudget < 0) e.minBudget = "Min budget cannot be negative";
    if (form.minBudget && form.maxBudget && +form.minBudget > +form.maxBudget) e.minBudget = "Min cannot exceed max budget";
    if (!form.startDate)          e.startDate   = "Start date is required";
    if (!form.endDate)            e.endDate     = "End date is required";
    if (form.startDate && form.endDate && form.endDate < form.startDate) e.endDate = "End date must be after start date";
    if (isSameDay && !form.endTime) e.endTime   = "End time is required for same-day tasks";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    try {
      setLoading(true);
      const payload = {
        title: form.title.trim(), description: form.description,
        priority: form.priority, fromLocation: form.fromLocation, toLocation: form.toLocation,
        toLat: form.toLat || null, toLng: form.toLng || null,
        minBudget: form.minBudget ? +form.minBudget : null, maxBudget: +form.maxBudget,
        startDate: formatLocalDate(form.startDate),
        endDate:   formatLocalDate(form.endDate),
        startTime: form.startTime || null,
        endTime:   form.endTime || null,
        instantTask: form.instantTask,
        details: (isSameDay && form.details.completionTime) ? form.details : undefined,
        ...(form.category && { category: form.category }),
      };
      if (editing) { await updateTask(editing.id, payload); formSuccess("Task updated successfully ✨"); }
      else         { await createTask(payload); formSuccess("Task posted! Workers will apply soon 🚀"); }
      navigate("/my-posts");
    } catch(e) { setErrors({ global: e.message || "Something went wrong. Please try again." }); }
    finally { setLoading(false); }
  };

  const handleDelete = async () => {
    if (!(await confirmDelete())) return;
    try {
      setLoading(true);
      await deleteTask(editing.id);
      formSuccess("Task deleted");
      navigate("/my-posts");
    } catch(e) { setErrors({ global: e.message || "Delete failed" }); }
    finally { setLoading(false); }
  };

  return (
    <div className="with-navbar post-task-page">
      <div className="container">
        <div className="post-task-header">
          <div>
            <h1 className="post-task-title">{editing ? "Edit Task" : "Post a Task"}</h1>
            <p className="post-task-sub">{editing ? "Update your task details" : "Describe what you need — get applications in minutes"}</p>
          </div>
          <button className="btn btn-ghost sm" onClick={() => navigate("/my-posts")}>← My Posts</button>
        </div>

        <div className="post-task-body wc">
          {errors.global && <div className="alert alert-error">⚠️ {errors.global}</div>}

          <form onSubmit={handleSubmit}>
            {/* Basic Info */}
            <div className="form-section">
              <h3 className="section-label">Basic Information</h3>
              <div className="form-row">
                <Field label="Task Title" required error={errors.title}>
                  <input className={`form-input ${errors.title ? "input-error" : ""}`} value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Need a plumber for pipe repair" />
                </Field>
                <div className="form-col">
                  <label>Category</label>
                  <TaskCategorySelect value={form.category} onChange={v => set("category", v)} placeholder="Select category..." />
                </div>
              </div>
              <div className="form-col" style={{ marginBottom:20 }}>
                <label>Description</label>
                <textarea className="form-input" rows="3" value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe the task — what, when, any requirements..." />
              </div>
              <div className="form-col" style={{ maxWidth:320 }}>
                <label>Priority Level</label>
                <div className="wc">
                  <Select classNamePrefix="rs" options={PRIORITY_OPTIONS} styles={priorityStyles} value={PRIORITY_OPTIONS.find(o => o.value === form.priority)} onChange={opt => set("priority", opt.value)} isSearchable={false}
                    formatOptionLabel={opt => <div><span style={{fontWeight:600}}>{opt.label}</span><div style={{fontSize:11,opacity:.6}}>{opt.desc}</div></div>}
                  />
                </div>
              </div>
            </div>

            {/* Budget */}
            <div className="form-section">
              <h3 className="section-label">Budget</h3>
              <div className="form-row">
                <Field label="Minimum Budget (₹)" error={errors.minBudget}>
                  <input type="number" className={`form-input ${errors.minBudget ? "input-error" : ""}`} value={form.minBudget} onChange={e => set("minBudget", e.target.value)} placeholder="0" min="0" />
                </Field>
                <Field label="Maximum Budget (₹)" required error={errors.maxBudget}>
                  <input type="number" className={`form-input ${errors.maxBudget ? "input-error" : ""}`} value={form.maxBudget} onChange={e => set("maxBudget", e.target.value)} placeholder="500" min="1" />
                </Field>
              </div>
            </div>

            {/* Location */}
            <div className="form-section">
              <h3 className="section-label">Location</h3>
              <p className="section-desc">📍 Type to search or click the GPS button to use your current location</p>
              <div className="form-row">
                <Field label="From Location (Optional)" error={errors.fromLocation}>
                  <OSMLocationInput value={form.fromLocation} onChange={v => set("fromLocation", v)} placeholder="Starting point (optional)" />
                </Field>
                <Field label="Work / Destination Location" required error={errors.toLocation}>
                  <OSMLocationInput
                    value={form.toLocation}
                    onChange={(v, lat, lng) => {
                      setForm(f => ({ ...f, toLocation: v, toLat: lat, toLng: lng }));
                      setErrors(e => ({ ...e, toLocation: "" }));
                    }}
                    placeholder="Where should work be done?"
                  />
                </Field>
              </div>
            </div>

            {/* Schedule */}
            <div className="form-section">
              <h3 className="section-label">Schedule</h3>
              <div className="form-row">
                <Field label="Start Date" required error={errors.startDate}>
                  <DatePicker
                    selected={form.startDate}
                    onChange={d => set("startDate", d)}
                    className={`form-input ${errors.startDate ? "input-error" : ""}`}
                    dateFormat="dd MMM yyyy"
                    minDate={new Date()}
                    placeholderText="Select start date"
                    dayClassName={getDayClass}
                  />
                </Field>
                <Field label="End Date" required error={errors.endDate}>
                  <DatePicker
                    selected={form.endDate}
                    onChange={d => set("endDate", d)}
                    className={`form-input ${errors.endDate ? "input-error" : ""}`}
                    dateFormat="dd MMM yyyy"
                    minDate={form.startDate || new Date()}
                    placeholderText="Select end date"
                    dayClassName={getDayClass}
                  />
                </Field>
              </div>

              {/* Time fields — only for same-day tasks, ClockTimePicker style */}
              {isSameDay && (
                <div className="form-row">
                  <Field label="Start Time (Optional)">
                    <input
                      className="form-input"
                      readOnly
                      value={form.startTime || ""}
                      placeholder="Click to set start time (optional)"
                      onClick={() => setShowStartClock(true)}
                      style={{ cursor:"pointer", maxWidth:280 }}
                    />
                  </Field>
                  <Field label="End Time" required error={errors.endTime}>
                    <input
                      className={`form-input ${errors.endTime ? "input-error" : ""}`}
                      readOnly
                      value={form.endTime || ""}
                      placeholder="Click to set end time"
                      onClick={() => setShowEndClock(true)}
                      style={{ cursor:"pointer", maxWidth:280 }}
                    />
                  </Field>
                </div>
              )}

              {/* Legacy completion time — hide if endTime set */}
              {isSameDay && !form.endTime && (
                <Field label="Completion Time" error={errors.completionTime}>
                  <input className={`form-input ${errors.completionTime ? "input-error" : ""}`} readOnly value={form.details.completionTime || ""} placeholder="Click to set time (optional)" onClick={() => setShowClock(true)} style={{ cursor:"pointer", maxWidth:300 }} />
                </Field>
              )}
            </div>

            {/* Instant Task option */}
            <div className="form-section">
              <h3 className="section-label">Task Mode</h3>
              <div
                className={`instant-task-toggle ${form.instantTask ? "active" : ""}`}
                onClick={() => set("instantTask", !form.instantTask)}
              >
                <div className="instant-task-icon">⚡</div>
                <div className="instant-task-info">
                  <strong>Instant Task (Rapido-style)</strong>
                  <p>First worker to apply gets auto-assigned. No waiting for review. Best for urgent tasks needing completion within the hour.</p>
                </div>
                <div className={`toggle-switch ${form.instantTask ? "on" : ""}`}>
                  <div className="toggle-knob" />
                </div>
              </div>
            </div>

            {showClock && (
              <ClockTimePicker value={form.details.completionTime} onChange={v => setForm(f => ({ ...f, details:{ completionTime:v } }))} onClose={() => setShowClock(false)} />
            )}
            {showStartClock && (
              <ClockTimePicker value={form.startTime} onChange={v => { set("startTime", v); setShowStartClock(false); }} onClose={() => setShowStartClock(false)} />
            )}
            {showEndClock && (
              <ClockTimePicker value={form.endTime} onChange={v => { set("endTime", v); setShowEndClock(false); }} onClose={() => setShowEndClock(false)} />
            )}

            <div className="post-task-actions">
              <button type="submit" className="btn btn-red" style={{ flex:1, height:52, fontSize:16 }} disabled={loading}>
                {loading ? "Saving..." : editing ? "Update Task" : "🚀 Post Task"}
              </button>
              {editing && (
                <button type="button" className="btn btn-ghost" style={{ height:52, padding:"0 28px" }} onClick={handleDelete} disabled={loading}>Delete Task</button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
export default PostTask;