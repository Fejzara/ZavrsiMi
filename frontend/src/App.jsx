import { useAuth } from "@clerk/clerk-react";
import { Routes, Route, Navigate, useLocation } from "react-router";
import { useEffect } from "react";
import HomePage from "./pages/HomePage";
import TaskPage from "./pages/TaskPage";
import ProfilePage from "./pages/ProfilePage";
import CreatePage from "./pages/CreatePage";
import EditTaskPage from "./pages/EditTaskPage";
import AdminBadgesPage from "./pages/AdminBadgesPage";
import Navbar from "./components/Navbar";
import useAuthReq from "./hooks/useAuthReq";
import useUserSync from "./hooks/useUserSync";
import { setupAxiosInterceptors } from "./lib/axios";

function App() {
  const { pathname } = useLocation();
  const { isClerkLoaded, isSignedIn } = useAuthReq();
  const { getToken } = useAuth();
  useUserSync();
  const mainMaxWidth =
    pathname === "/" || pathname.startsWith("/task/")
      ? "max-w-screen-2xl"
      : "max-w-2xl";

  useEffect(() => {
    setupAxiosInterceptors(getToken);
  }, [getToken]);

  if (!isClerkLoaded) return null;

  return (
    <div className="min-h-screen bg-base-100">
      <Navbar />
      <main className={`${mainMaxWidth} w-full mx-auto px-4 sm:px-6 lg:px-8 py-8`}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/task/:id" element={<TaskPage />} />
          <Route path="/profile" element={isSignedIn ? <ProfilePage /> : <Navigate to="/" />} />
          <Route path="/create" element={isSignedIn ? <CreatePage /> : <Navigate to="/" />} />
          <Route path="/edit/:id" element={<EditTaskPage />} />
          <Route path="/admin/badges" element={isSignedIn ? <AdminBadgesPage /> : <Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;