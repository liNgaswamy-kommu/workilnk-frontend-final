import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { resetPassword } from "../../services/authService";
import { formSuccess, formError } from "../../utils/alert";
import "./Auth.css";

function ResetPassword() {
  const { state } = useLocation();
  const navigate  = useNavigate();
  const email = state?.email || "";
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm]   = useState("");
  const [showPass, setShowPass] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600);
  const [loading, setLoading]   = useState(false);

  useEffect(() => {
    if (!email || timeLeft <= 0) return;
    const t = setInterval(() => setTimeLeft(x => x - 1), 1000);
    return () => clearInterval(t);
  }, [timeLeft, email]);

  const match = confirm && password === confirm;
  const min = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const sec = String(timeLeft % 60).padStart(2, "0");

  const handleReset = async (e) => {
    e.preventDefault();
    if (!match) return formError("Passwords do not match");
    try {
      setLoading(true);
      await resetPassword({ email, otp, newPassword: password });
      formSuccess("Password reset successful 🔐");
      setTimeout(() => navigate("/login"), 1200);
    } catch { formError("Invalid or expired OTP"); }
    finally { setLoading(false); }
  };

  if (!email) return null;

  return (
    <div className="auth-page" style={{ gridTemplateColumns:"1fr" }}>
      <div className="auth-right" style={{ width:"100%", minHeight:"100vh" }}>
        <div className="auth-card wc" style={{ maxWidth:420 }}>
          <div className="auth-card-header">
            <div className="auth-brand" style={{ marginBottom:16 }}><span className="brand-w">Worki</span><span className="brand-l" style={{ color:"#111" }}>Lnk</span></div>
            <h2>Reset Password</h2>
            <p>OTP sent to <strong>{email}</strong> · Expires in {min}:{sec}</p>
          </div>
          <form onSubmit={handleReset}>
            <div className="field">
              <label>OTP Code</label>
              <input className="form-input" placeholder="Enter 6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)} required />
            </div>
            <div className="field">
              <label>New Password</label>
              <div className="input-row">
                <input className="form-input" type={showPass ? "text" : "password"} placeholder="Min. 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="button" className="input-addon" onClick={() => setShowPass(!showPass)}>
                  <i className={`bi bi-eye${showPass ? "-slash" : ""}`} />
                </button>
              </div>
            </div>
            <div className="field">
              <label>Confirm Password</label>
              <input className={`form-input ${confirm && (match ? "match-ok" : "match-fail")}`} type="password" placeholder="Re-enter password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
              {confirm && <div className={`password-hint ${match ? "ok" : "fail"}`}>{match ? "✓ Passwords match" : "✗ Passwords don't match"}</div>}
            </div>
            <button className="btn btn-red w-full" style={{ height:50, fontSize:15 }} disabled={!otp || !match || loading}>
              {loading ? "Resetting..." : "Reset Password →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
export default ResetPassword;
