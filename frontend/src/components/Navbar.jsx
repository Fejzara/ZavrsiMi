import { SignInButton, SignOutButton,UserButton, useAuth} from "@clerk/react";
import { Link } from "react-router";
import {ShoppingBagIcon,PlusIcon,UserIcon} from "lucide-react";
function Navbar() {
  const { isSignedIn } = useAuth();
  return (
    <div className="navbar bg-base-300">
      <div className="max-w-5xl mx-auto w-full px-4 flec justify-between items-center">
      {/*LOGO-LEFT SIDE*/}
      <div className="flex-1">
        <Link to="/" className="btn btn-ghost gap-2">
          <ShoppingBagIcon className="size-5 text-primary" />
          <span className="text-lg font-bold font-mon uppercase tracking-wider">Productify</span>
        </Link>

        <div className="flex gap-2 items-center">
          <ThemeSelector />
          {isSignedIn ?(
            
          ):()}

        </div>
      </div>
     </div>
    </div>
    );
}
export default Navbar;   


