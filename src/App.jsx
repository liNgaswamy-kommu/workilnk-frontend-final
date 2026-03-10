import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useAuth } from "./context/useAuth";
import ProtectedRoute from "./utils/ProtectedRoute";

import Navbar        from "./components/Navbar/Navbar";
import Landing       from "./pages/landing/Landing";
import Login         from "./pages/auth/Login";
import Signup        from "./pages/auth/Signup";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword  from "./pages/auth/ResetPassword";
import Profile       from "./pages/profile/Profile";
import PostTask      from "./pages/tasks/PostTask";
import MyPostedTasks from "./pages/tasks/MyPostedTasks";
import BrowseTasks   from "./pages/tasks/BrowseTasks";
import TaskApplications from "./pages/tasks/TaskApplications";

function App() {
  const { loading } = useAuth();
  if (loading) return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"#0a0a0c", gap:16 }}>
      <div style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:800, color:"#e63232", letterSpacing:1 }}>WorkiLnk</div>
      <div style={{ width:40, height:3, background:"linear-gradient(90deg,#e63232,transparent)", borderRadius:2, animation:"pulse 1s infinite" }} />
    </div>
  );

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"                     element={<Landing />} />
        <Route path="/login"                element={<Login />} />
        <Route path="/signup"               element={<Signup />} />
        <Route path="/forgot-password"      element={<ForgotPassword />} />
        <Route path="/reset-password"       element={<ResetPassword />} />
        <Route path="/profile"              element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/post-task"            element={<ProtectedRoute><PostTask /></ProtectedRoute>} />
        <Route path="/my-posts"             element={<ProtectedRoute><MyPostedTasks /></ProtectedRoute>} />
        <Route path="/browse"               element={<ProtectedRoute><BrowseTasks /></ProtectedRoute>} />
        <Route path="/applications/:taskId" element={<ProtectedRoute><TaskApplications /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
