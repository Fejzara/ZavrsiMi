import { SignInButton, SignOutButton, SignUpButton, UserButton, useAuth } from "@clerk/clerk-react";
import { Link } from "react-router";
import { PlusIcon, UserIcon, MapPinCheckInsideIcon, ShieldIcon } from "lucide-react";
import ThemeSelector from "./ThemeSelector";
import { useEffect, useState } from "react";
import { getCurrentUser } from "../lib/api";

function Navbar() {
  const { isSignedIn } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        const userData = await getCurrentUser();
        setUser(userData);
      } catch (err) {
        console.error("Error fetching user:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [isSignedIn]);

  const isAdmin = user?.admin || false;

  return (
    <div className="navbar bg-base-300 shadow-md mb-4 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto w-full px-4 flex justify-between items-center">
        {/* LOGO - LEFT SIDE */}
        <div className="flex-1 flex items-center justify-between">
          <Link to="/" className="btn btn-ghost gap-2">
            <MapPinCheckInsideIcon className="size-5 text-green-500" />
            <span className="text-lg font-bold font-sans tracking-wider">Završi Mi</span>
          </Link>

          <div className="flex gap-2 items-center">
            <ThemeSelector />
            {isSignedIn ? (
              <>
                <Link to="/create" className="btn btn-primary btn-sm gap-1 rounded-full">
                  <PlusIcon className="size-4" />
                  <span className="hidden sm:inline">Novi zadatak</span>
                </Link>
                {isAdmin && (
                  <Link to="/admin/badges" className="btn btn-ghost btn-sm gap-1 text-warning">
                    <ShieldIcon className="size-4" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                )}
                <Link to="/profile" className="btn btn-ghost btn-sm gap-1">
                  <UserIcon className="size-4" />
                  <span className="hidden sm:inline">Pogledaj profil</span>
                </Link>
                <UserButton />
              </>
            ) : (
              <>
                <SignInButton mode="modal">
                  <button className="btn btn-ghost btn-sm">Prijavi se</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="btn btn-primary btn-sm">Registruj se</button>
                </SignUpButton>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Navbar;