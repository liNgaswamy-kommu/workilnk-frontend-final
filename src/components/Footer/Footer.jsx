import "./Footer.css";
function Footer() {
  return (
    <footer className="wl-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo-w">Worki</span><span className="footer-logo-l">Lnk</span>
          <p>Connecting people with trusted local workers.</p>
        </div>
        <div className="footer-links">
          <span>About</span><span>Services</span><span>Contact</span><span>Privacy</span><span>Terms</span>
        </div>
        <p className="footer-copy">© {new Date().getFullYear()} WorkiLnk. All rights reserved.</p>
      </div>
    </footer>
  );
}
export default Footer;
