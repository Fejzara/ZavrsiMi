import { useAuth, useUser } from "@clerk/react";
import { useMutation} from "@tanstack/react-query";
import { useEffect } from "react";
import { syncUser } from "../lib/api";

function useUserSync() {
  const { isSignedIn } = useAuth();
  const { user } = useUser();

  const { mutate: syncUserMutation, isPending, isSuccess } = useMutation({ mutationFn: syncUser });

  useEffect(() => {
    console.log("useEffect fired", { isSignedIn, isPending, isSuccess, userId: user?.id });
    if (isSignedIn && user && !isPending && !isSuccess) {
      console.log("Calling syncUserMutation!");
      syncUserMutation({
        email: user.primaryEmailAddress?.emailAddress,
        ime: user.firstName || "",
        prezime: user.lastName || "",
        imageUrl: user.imageUrl,
      });
    }
  }, [isSignedIn, user?.id]);

  return { isSynced: isSuccess };
}

export default useUserSync;