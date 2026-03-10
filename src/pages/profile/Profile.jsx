import { useRef, useState, useEffect } from "react";
import { useAuth } from "../../context/useAuth";
import { apiRequest, BACKEND_URL } from "../../services/api";
import defaultAvatar from "../../assets/default-avatar.png";
import { toastSuccess, toastError } from "../../utils/alert";
import "./Profile.css";

function Profile() {
  const { user, setUser } = useAuth();
  const fileRef  = useRef(null);
  const menuRef  = useRef(null);
  const photoRef = useRef(null);
  const [showMenu, setShowMenu] = useState(false);
  const [form, setForm] = useState({ name:user?.name||"", phone:user?.phone||"", bio:user?.bio||"", address:user?.address||"" });

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target) && photoRef.current && !photoRef.current.contains(e.target))
        setShowMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!user) return null;

  const uploadPhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const fd = new FormData();
      fd.append("file", file);
      const token = localStorage.getItem("token");
      const res = await fetch(`${BACKEND_URL}/api/users/me/profile-pic`, { method:"POST", headers:{ Authorization:`Bearer ${token}` }, body:fd });
      const path = await res.text();
      setUser(prev => ({ ...prev, profilePic:`${BACKEND_URL}${path}?t=${Date.now()}` }));
      toastSuccess("Photo updated 📸");
      setShowMenu(false);
    } catch { toastError("Failed to upload photo"); }
  };

  const removePhoto = async () => {
    try {
      await apiRequest("/api/users/me/profile-pic", "DELETE");
      setUser(prev => ({ ...prev, profilePic:null }));
      toastSuccess("Photo removed");
      setShowMenu(false);
    } catch { toastError("Failed to remove photo"); }
  };

  const saveProfile = async () => {
    try {
      const updated = await apiRequest("/api/users/me", "PUT", form);
      setUser(prev => ({ ...prev, ...updated, profilePic: updated.profilePic ? `${BACKEND_URL}${updated.profilePic}?t=${Date.now()}` : prev.profilePic }));
      toastSuccess("Profile updated ✅");
    } catch { toastError("Failed to update profile"); }
  };

  return (
    <div className="with-navbar profile-page">
      <div className="profile-container">

        {/* HEADER CARD */}
        <div className="profile-hero">
          <div className="avatar-wrapper" style={{ position:"relative", display:"inline-block" }}>
            <img ref={photoRef} src={user.profilePic || defaultAvatar} alt="profile" className="profile-avatar" onClick={() => setShowMenu(p => !p)} />
            <div className="avatar-edit-icon" onClick={() => setShowMenu(p => !p)}>✏️</div>
            {showMenu && (
              <div ref={menuRef} className="avatar-menu">
                {user.profilePic && <div className="avatar-menu-item" onClick={() => window.open(user.profilePic,"_blank")}>👁 View Photo</div>}
                <div className="avatar-menu-item" onClick={() => fileRef.current?.click()}>📷 Change Photo</div>
                {user.profilePic && <div className="avatar-menu-item danger" onClick={removePhoto}>🗑 Remove Photo</div>}
              </div>
            )}
            <input type="file" hidden ref={fileRef} accept="image/*" onChange={uploadPhoto} />
          </div>
          <div className="profile-hero-info">
            <h1>{user.name}</h1>
            <p>{user.email}</p>
            {user.phone && <p>📱 {user.phone}</p>}
          </div>
        </div>

        {/* EDIT FORM */}
        <div className="profile-form-card wc">
          <h3 className="section-title">Edit Profile</h3>
          <div className="form-row">
            <div className="form-col">
              <label>Full Name</label>
              <input className="form-input" value={form.name} onChange={e => setForm(p => ({...p, name:e.target.value}))} />
            </div>
            <div className="form-col">
              <label>Email Address</label>
              <input className="form-input" value={user.email} disabled />
            </div>
          </div>
          <div className="form-col" style={{ marginBottom:18 }}>
            <label>Phone Number</label>
            <input className="form-input" value={form.phone} onChange={e => setForm(p => ({...p, phone:e.target.value}))} />
          </div>
          <div className="form-col" style={{ marginBottom:18 }}>
            <label>Bio</label>
            <textarea className="form-input" rows="3" value={form.bio} onChange={e => setForm(p => ({...p, bio:e.target.value}))} placeholder="Tell others about yourself..." />
          </div>
          <div className="form-col" style={{ marginBottom:28 }}>
            <label>Address</label>
            <textarea className="form-input" rows="2" value={form.address} onChange={e => setForm(p => ({...p, address:e.target.value}))} placeholder="Your address" />
          </div>
          <button className="btn btn-red" style={{ height:50, fontSize:15, paddingLeft:32, paddingRight:32 }} onClick={saveProfile}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}
export default Profile;
