import { SignInButton, SignOutButton, useAuth} from "@clerk/react";
import { Routes } from "react-router";
import HomePage from "./pages/HomePage";
import TaskPage from "./pages/TaskPage";
import ProfilePage from "./pages/ProfilePage";  
import CreatePage from "./pages/CreatePage";
import EditPage from "./pages/EditPage";
function App() {
  const { isSignedIn } = useAuth();
  return (
    <div className="main-h-screen bg base-100">
     <Navbar />
     <main className="max-w-5xl mx-auto px-4 py-8">
      <Routes>

        <Route path="/" element={<HomePage/>} />
        <Route path="/task/:id" element={<TaskPage/>} />
        <Route path="/profile" element={<ProfilePage/>} />
        <Route path="/create" element={<CreatePage/>} />
        <Route path="/edit/:id" element={<EditPage/>} />

      </Routes>
     </main>
    </div>
  );
}

export default App;
