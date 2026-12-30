<<<<<<< HEAD
<<<<<<< Updated upstream
import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
=======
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
>>>>>>> queries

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
<<<<<<< HEAD
    <>
      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          type="button"
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
=======
import { SignInButton, SignOutButton, useAuth} from "@clerk/react";

function App() {
  const { isSignedIn } = useAuth();
  return (
    <div className="">
      <h1 className="text-red-500">ghjlkjkl</h1>
      <button className="btn btn-primary">Click me</button>  
       {isSignedIn ? <SignOutButton /> : <SignInButton mode="modal" />}
    </div>
  );
>>>>>>> Stashed changes
=======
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
>>>>>>> queries
}

export default App;