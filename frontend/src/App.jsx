import { SignIn, SignInButton } from "@clerk/clerk-react";

function App() {

  return (
    <div className="">
      <h1 className="text-red-500"> Hello world!</h1>
    <button className="btn btn-primary">Click me</button>
    <SignInButton mode="modal"  />

    </div>
  );
}

export default App
