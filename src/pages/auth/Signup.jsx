import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../../services/authService";
import { formSuccess, formError } from "../../utils/alert";
import { isValidEmail, isValidPhone, isStrongPassword } from "../../utils/validators";
import "./Auth.css";

function Signup() {
  const [form, setForm]         = useState({ name:"", email:"", password:"", confirmPassword:"", phone:"" });
  const [showPass, setShowPass] = useState(false);
  const [passwordMatch, setMatch] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [alert]       = useState(null);
  const navigate = useNavigate();

 

  const set = (key, val) => {
    const updated = { ...form, [key]: val };
    setForm(updated);
    if (key === "password" || key === "confirmPassword") {
      if (!updated.confirmPassword) setMatch(null);
      else setMatch(updated.password === updated.confirmPassword);
    }
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  if (!form.name.trim() || form.name.trim().length < 2) return formError("Please enter your full name");
  if (!isValidEmail(form.email))              return formError("Please enter a valid email address");
  if (!isValidPhone(form.phone))              return formError("Phone must be a valid 10-digit Indian number");
  if (!isStrongPassword(form.password))       return formError("Password must be at least 6 characters");
  if (form.password !== form.confirmPassword) return formError("Passwords do not match");
  try {
    setLoading(true);
    const { confirmPassword: _, ...payload } = form;
    await signupUser(payload);
    formSuccess("Account created! Welcome 🎉");
    setTimeout(() => navigate("/login"), 1500);
  } catch(e) {
    formError(e.message || "Signup failed. Please try again.");
  } finally { setLoading(false); }
};

  return (
    <div className="auth-page">
      {alert && (
        <div className={`auth-alert auth-alert-${alert.type}`}>
          <span className="auth-alert-icon">{alert.type === "success" ? "✓" : "⚠"}</span>
          {alert.msg}
        </div>
      )}
      <div className="auth-left">
        <h1 className="auth-headline">Start earning.<br />Start posting.</h1>
        <p className="auth-tagline">Join thousands of people using WorkiLnk to get work done or find new opportunities near them.</p>
        <div className="auth-stats">
          <div className="stat"><span className="stat-num">₹199</span><span className="stat-label">Avg Task Value</span></div>
          <div className="stat"><span className="stat-num">2 Min</span><span className="stat-label">To Post a Task</span></div>
          <div className="stat"><span className="stat-num">Near by</span><span className="stat-label">Workers Only</span></div>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Create Account</h2>
            <p>Join WorkiLnk for free today</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Full Name</label>
              <input className="form-input" placeholder="Your full name" value={form.name} onChange={e => set("name", e.target.value)} required />
            </div>
            <div className="field">
              <label>Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} required />
            </div>
            <div className="field">
              <label>Phone Number</label>
              <input className="form-input" type="tel" placeholder="10-digit mobile number" value={form.phone} onChange={e => set("phone", e.target.value)} maxLength={10} required />
            </div>
            <div className="field">
              <label>Password</label>
              <div className="input-row">
                <input className="form-input" type={showPass ? "text" : "password"} placeholder="Min. 6 characters" value={form.password} onChange={e => set("password", e.target.value)} required />
                <button type="button" className="input-addon" onClick={() => setShowPass(!showPass)}>
                  <i className={`bi bi-eye${showPass ? "-slash" : ""}`} />
                </button>
              </div>
            </div>
            <div className="field">
              <label>Confirm Password</label>
              <input className={`form-input ${passwordMatch === true ? "match-ok" : passwordMatch === false ? "match-fail" : ""}`} type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={e => set("confirmPassword", e.target.value)} required />
              {passwordMatch !== null && (
                <div className={`password-hint ${passwordMatch ? "ok" : "fail"}`}>
                  {passwordMatch ? "✓ Passwords match" : "✗ Passwords don't match"}
                </div>
              )}
            </div>
            <button type="submit" className="btn btn-red w-full" style={{ height:50, fontSize:15, marginTop:8 }} disabled={loading}>
              {loading ? "Creating Account..." : "Create Account →"}
            </button>
          </form>
          <div className="divider-text">Already have an account?</div>
          <Link to="/login" className="btn btn-ghost w-full" style={{ textDecoration:"none" }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}
export default Signup;
