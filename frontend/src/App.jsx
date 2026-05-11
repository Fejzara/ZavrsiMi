import { SignInButton, SignOutButton, useAuth} from "@clerk/react";
import { Routes, Route, Navigate } from "react-router";
import HomePage from "./pages/HomePage";
import TaskPage from "./pages/TaskPage";
import ProfilePage from "./pages/ProfilePage";  
import CreatePage from "./pages/CreatePage";
import EditTaskPage from "./pages/EditTaskPage";
import Navbar from "./components/Navbar"; // ili gdje god ti je navbar.jsx
import useAuthReq from "./hooks/useAuthReq";
import useUserSync from "./hooks/useUserSync";
function App() {
   const { isClerkLoaded,isSignedIn } = useAuthReq();
  useUserSync();
  if (!isClerkLoaded) return null;
  return (
    <div className="main-h-screen bg base-100">
      <Navbar />
     <main className="max-w-2xl mx-auto px-4 py-8">
      <Routes>

        <Route path="/" element={<HomePage/>} />
        <Route path="/task/:id" element={<TaskPage/>} />
        <Route path="/profile" element={<ProfilePage/>} />
        <Route path="/create" element={isSignedIn ?<CreatePage/> : <Navigate to ={"/"}/>} />

       {/* <Route path="/create" element={<CreatePage/>} /> */}
        <Route path="/edit/:id" element={<EditTaskPage/>} />

      </Routes>
     </main>
    </div>
  );
}

export default App;
