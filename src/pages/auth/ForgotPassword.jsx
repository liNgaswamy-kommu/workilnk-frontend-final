import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPassword } from "../../services/authService";
import { formSuccess, formError } from "../../utils/alert";
import "./Auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return formError("Please enter your email");
    try {
      setLoading(true);
      await forgotPassword(email);
      formSuccess("OTP sent to your email 📩");
      setTimeout(() => navigate("/reset-password", { state: { email } }), 1200);
    } catch { formError("Failed to send OTP. Please try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="auth-page" style={{ gridTemplateColumns:"1fr" }}>
      <div className="auth-right" style={{ width:"100%", minHeight:"100vh" }}>
        <div className="auth-card wc" style={{ maxWidth:420 }}>
          <div className="auth-card-header">
            <div className="auth-brand" style={{ marginBottom:16 }}><span className="brand-w">Worki</span><span className="brand-l" style={{ color:"#111" }}>Lnk</span></div>
            <h2>Forgot Password</h2>
            <p>Enter your email and we'll send you an OTP</p>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <button className="btn btn-red w-full" style={{ height:50, fontSize:15 }} disabled={loading}>
              {loading ? "Sending..." : "Send OTP →"}
            </button>
          </form>
          <div className="divider-text">Remembered your password?</div>
          <Link to="/login" style={{ display:"flex", alignItems:"center", justifyContent:"center", height:50, border:"1.5px solid #e5e7eb", borderRadius:"var(--r-md)", color:"#111", fontWeight:700, fontSize:15, textDecoration:"none" }}>
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
export default ForgotPassword;
