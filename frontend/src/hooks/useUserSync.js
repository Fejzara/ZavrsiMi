import { useAuth,useUser } from "@clerk/clerk-react";
import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { syncUser } from "../lib/api";

function useUserSync() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { isLoaded: userLoaded, user } = useUser();
  const hasSynced = useRef(false);

  const { mutate: syncUserMutation, isPending, isSuccess } = useMutation({
    mutationFn: syncUser,
  });

  useEffect(() => {
    if (!authLoaded || !userLoaded) return;
    if (!isSignedIn || !user) return;
    if (hasSynced.current || isPending || isSuccess) return;

    hasSynced.current = true;
    syncUserMutation({
      email: user.primaryEmailAddress?.emailAddress,
      ime: user.firstName || "",
      prezime: user.lastName || "",
      imageUrl: user.imageUrl,
    });
  }, [authLoaded, userLoaded, isSignedIn, user?.id]);

  return { isSynced: isSuccess };
}

export default useUserSync;