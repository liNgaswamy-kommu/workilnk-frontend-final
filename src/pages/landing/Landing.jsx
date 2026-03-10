import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth";
import Footer from "../../components/Footer/Footer";
import { LANDING_SERVICES } from "../../constants/taskCategories";
import "./Landing.css";

const STATS = [
  { num: "10K+", label: "Tasks Completed" },
  { num: "5K+",  label: "Active Workers"  },
  { num: "50+",  label: "Cities Covered"  },
  { num: "98%",  label: "Satisfaction"    },
];

const HOW_IT_WORKS = [
  { step: "01", title: "Post a Task",      desc: "Describe what you need, set your budget and location. Takes less than 2 minutes.", icon: "📋" },
  { step: "02", title: "Get Applications", desc: "Skilled local workers will see your task and send their bids.",                   icon: "📬" },
  { step: "03", title: "Choose & Accept",  desc: "Review profiles, pick the best fit, and accept with one click.",                  icon: "✅" },
  { step: "04", title: "Work Done, Pay",   desc: "Once work is completed to your satisfaction, release payment securely.",          icon: "💳" },
];

const TESTIMONIALS = [
  { name: "Ravi Kumar",   role: "House Owner, Hyderabad",  text: "Found a great plumber within 30 minutes. Professional and fair price. Highly recommended!", avatar: "RK", color: "#e63232" },
  { name: "Priya Sharma", role: "Working Professional",    text: "Posted a task for home cleaning and got 5 bids in an hour. The platform is so easy to use!", avatar: "PS", color: "#8b5cf6" },
  { name: "Suresh Reddy", role: "Freelance Worker",        text: "I get regular jobs through WorkiLnk. The payment system is safe and I always get paid on time.", avatar: "SR", color: "#0ea5e9" },
];

const PROFESSIONS = [
  { icon: "🏠", title: "Home Owners",        desc: "Post household, repair, cleaning tasks quickly" },
  { icon: "👨‍💼", title: "Office Managers",    desc: "Get admin, digital, delivery tasks done" },
  { icon: "👨‍🌾", title: "Farmers",            desc: "Find labour, transport, and equipment help" },
  { icon: "👨‍⚕️", title: "Healthcare Workers", desc: "Hire assistants, cleaners, errand runners" },
  { icon: "👨‍🎓", title: "Students",           desc: "Earn by tutoring, digital work, delivery" },
  { icon: "🛠️",  title: "Skilled Workers",    desc: "Find consistent local jobs in your trade" },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleServiceClick = (category) => {
    navigate(user ? "/browse" : "/signup", user ? { state: { filterCategory: category } } : undefined);
  };

  return (
    <div className="l-wrap">

      {/* ═══════════════════════════════ HERO ═══════════════════════════════ */}
      <section className="l-hero">
        {/* Background layers */}
        <div className="l-hero-noise" />
        <div className="l-hero-grid" />
        <div className="l-hero-orb l-hero-orb-1" />
        <div className="l-hero-orb l-hero-orb-2" />

        <div className="l-hero-inner">
          {/* Left: text */}
          <div className="l-hero-text">
            <div className="l-pill">
              <span className="l-pill-dot" />
              India's #1 Local Task Platform
            </div>

            <h1 className="l-hero-h1">
              Get Things<br />
              Done <em>Locally</em><br />
              &amp; Fast
            </h1>

            <p className="l-hero-sub">
              Connect with skilled workers in your area. Post a task,
              receive bids, hire the best — safely and quickly.
            </p>

            <div className="l-hero-btns">
              <button className="l-btn-primary" onClick={() => navigate(user ? "/post-task" : "/signup")}>
                {user ? "Post a Task" : "Get Started Free"}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <button className="l-btn-ghost" onClick={() => navigate(user ? "/browse" : "/login")}>
                {user ? "Browse Tasks" : "Sign In"}
              </button>
            </div>

            <div className="l-trust">
              {["Free to join", "Verified workers", "Secure payments"].map(t => (
                <span key={t} className="l-trust-item">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="6" stroke="#e63232" strokeWidth="1.4"/><path d="M4.5 7l2 2 3-3" stroke="#e63232" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right: floating cards */}
          <div className="l-hero-cards">
            <div className="l-hero-card l-hc-1">
              <span className="l-hc-icon">🔧</span>
              <div>
                <div className="l-hc-title">Plumbing Fix</div>
                <div className="l-hc-meta">3 bids · ₹500 – ₹800</div>
              </div>
            </div>
            <div className="l-hero-card l-hc-main">
              <div className="l-hc-main-top">
                <div className="l-hc-avatar">liN</div>
                <div>
                  <div className="l-hc-title">liNgaswamy Ramachandra</div>
                  <div className="l-hc-meta">⭐ 4.9 · Electrician</div>
                </div>
                <span className="l-hc-badge">Available</span>
              </div>
              <div className="l-hc-main-bid">
                <span>Bid Amount</span>
                <strong>₹1,200</strong>
              </div>
              <div className="l-hc-main-btn">Accept &amp; Hire →</div>
            </div>
            <div className="l-hero-card l-hc-2">
              <span className="l-hc-icon">✅</span>
              <div>
                <div className="l-hc-title">Task Completed!</div>
                <div className="l-hc-meta">Payment released securely</div>
              </div>
            </div>
            <div className="l-hero-card l-hc-3">
              <span className="l-hc-icon">⭐</span>
              <div>
                <div className="l-hc-title">Worker Rated 5★</div>
                <div className="l-hc-meta">Hyderabad · Just now</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ STATS ═════════════════════════════ */}
      <div className="l-stats">
        {STATS.map((s, i) => (
          <div key={s.label} className="l-stat">
            <span className="l-stat-num">{s.num}</span>
            <span className="l-stat-label">{s.label}</span>
            {i < STATS.length - 1 && <div className="l-stat-div" />}
          </div>
        ))}
      </div>

      {/* ═══════════════════════════════ SERVICES ══════════════════════════ */}
      <section className="l-section">
        <div className="l-container">
          <div className="l-section-hdr">
            <span className="l-eyebrow">Services</span>
            <h2>Find Help for Any Task</h2>
            <p>From small fixes to big projects — skilled workers ready near you</p>
          </div>
          <div className="l-services">
            {LANDING_SERVICES.map((s, i) => (
              <div key={s.title} className="l-service-card" onClick={() => handleServiceClick(s.category)} style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="l-service-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <span className="l-service-cta">Find Workers →</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ HOW IT WORKS ══════════════════════ */}
      <section className="l-section l-section-dark">
        <div className="l-container">
          <div className="l-section-hdr">
            <span className="l-eyebrow">Process</span>
            <h2>How WorkiLnk Works</h2>
            <p>Simple 4-step process to get things done</p>
          </div>
          <div className="l-steps">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.step} className="l-step">
                <div className="l-step-top">
                  <span className="l-step-icon">{step.icon}</span>
                  <span className="l-step-num">{step.step}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
                {i < HOW_IT_WORKS.length - 1 && <div className="l-step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ WHO IT'S FOR ══════════════════════ */}
      <section className="l-section">
        <div className="l-container">
          <div className="l-section-hdr">
            <span className="l-eyebrow">For Everyone</span>
            <h2>Built for Every Profession</h2>
            <p>Whether you need help or want to earn — WorkiLnk works for you</p>
          </div>
          <div className="l-professions">
            {PROFESSIONS.map(p => (
              <div key={p.title} className="l-profession-card" onClick={() => navigate(user ? "/browse" : "/signup")}>
                <span className="l-profession-icon">{p.icon}</span>
                <h3>{p.title}</h3>
                <p>{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ TESTIMONIALS ══════════════════════ */}
      <section className="l-section l-section-dark">
        <div className="l-container">
          <div className="l-section-hdr">
            <span className="l-eyebrow">Reviews</span>
            <h2>Trusted by Thousands</h2>
          </div>
          <div className="l-testimonials">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="l-testimonial">
                <div className="l-t-stars">{"⭐".repeat(5)}</div>
                <p className="l-t-text">"{t.text}"</p>
                <div className="l-t-author">
                  <div className="l-t-avatar" style={{ background: t.color }}>{t.avatar}</div>
                  <div>
                    <div className="l-t-name">{t.name}</div>
                    <div className="l-t-role">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════ CTA ═══════════════════════════════ */}
      <section className="l-cta">
        <div className="l-cta-orb" />
        <div className="l-container">
          <div className="l-cta-inner">
            <span className="l-eyebrow">Join Today</span>
            <h2>Ready to Get Started?</h2>
            <p>Join WorkiLnk today — completely free. No credit card required.</p>
            <div className="l-cta-btns">
              <button className="l-btn-primary" onClick={() => navigate(user ? "/post-task" : "/signup")}>
                {user ? "Post a Task" : "Create Free Account"} →
              </button>
              <button className="l-btn-outline" onClick={() => navigate(user ? "/browse" : "/login")}>
                {user ? "Find Work" : "Sign In"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}