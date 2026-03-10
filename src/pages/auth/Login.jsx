import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import { apiRequest, BACKEND_URL } from "../../services/api";
import { useAuth } from "../../context/useAuth";
import { formSuccess,formError } from "../../utils/alert";
import "./Auth.css";

function Login() {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [alert]       = useState(null); // { msg, type: "success"|"error" }
  const navigate = useNavigate();
  const { setUser } = useAuth();



  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await loginUser({ email, password });
      localStorage.setItem("token", res.token);
      const userData = await apiRequest("/api/users/me");
      setUser({ ...userData, profilePic: userData.profilePic ? BACKEND_URL + userData.profilePic : null });
      formSuccess("Welcome back! 🎉");
      setTimeout(() => navigate("/"), 2500);
    } catch (err) {
      formError("Invalid email or password",err);
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">

      {/* BOTTOM-RIGHT TOAST ALERT */}
      {alert && (
        <div className={`auth-alert auth-alert-${alert.type}`}>
          <span className="auth-alert-icon">
            {alert.type === "success" ? "✓" : "⚠"}
          </span>
          {alert.msg}
        </div>
      )}

      <div className="auth-left">
        <h1 className="auth-headline">Your work.<br />Your terms.</h1>
        <p className="auth-tagline">Connect with trusted local workers and get things done — fast.</p>
        <div className="auth-stats">
          <div className="stat"><span className="stat-num">10K+</span><span className="stat-label">Tasks Posted</span></div>
          <div className="stat"><span className="stat-num">5K+</span><span className="stat-label">Workers</span></div>
          <div className="stat"><span className="stat-num">98%</span><span className="stat-label">Satisfaction</span></div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div className="auth-card-header">
            <h2>Sign In</h2>
            <p>Welcome back to WorkiLnk</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label>Email Address</label>
              <input className="form-input" type="email" placeholder="you@example.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>

            <div className="field">
              <label>Password</label>
              <div className="input-row">
                <input className="form-input" type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)} required />
                <button type="button" className="input-addon" onClick={() => setShowPass(!showPass)}>
                  <i className={`bi bi-eye${showPass ? "-slash" : ""}`} />
                </button>
              </div>
            </div>

            <div className="forgot-link">
              <Link to="/forgot-password">Forgot password?</Link>
            </div>

            <button type="submit" className="btn btn-red w-full" style={{ height:50, fontSize:15 }} disabled={loading}>
              {loading ? "Signing in..." : "Sign In →"}
            </button>
          </form>

          <div className="divider-text">Don't have an account?</div>
          <Link to="/signup" className="btn btn-ghost w-full" style={{ textDecoration:"none" }}>
            Create Account
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Login;