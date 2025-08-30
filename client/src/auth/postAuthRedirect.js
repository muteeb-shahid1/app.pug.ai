// src/auth/postAuthRedirect.js
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

/** Decide where to go after a successful auth */
export async function postAuthRedirect(navigate, uid, isNewUser = false, currentPath = null) {
  console.log(`[postAuthRedirect] Called with currentPath=${currentPath}, isNewUser=${isNewUser}`);
  try {
    // If we know this is a new user from the auth flow, go straight to profile creation
    if (isNewUser) {
      console.log(`[postAuthRedirect] New user - redirecting to /create-profile`);
      navigate("/create-profile", { replace: true });
      return;
    }

    // For existing users or when we're not sure, check the database
    const ref = doc(db, "profiles", uid);
    const snap = await getDoc(ref);

    if (!snap.exists()) {
      console.log(`[postAuthRedirect] No profile found - redirecting to /create-profile`);
      navigate("/create-profile", { replace: true });
      return;
    }

    const profileData = snap.data();
    const status = profileData?.status || {};
    console.log(`[postAuthRedirect] Profile status:`, status);

    // Show Welcome every time they're approved (simple version)
    // But avoid redirect loop by not redirecting to welcome when already on /home
    if (status.approved && currentPath !== "/home") {
      console.log(`[postAuthRedirect] Approved user, not on /home - redirecting to /welcome`);
      navigate("/welcome", { replace: true });
      return;
    } else if (status.approved) {
      console.log(`[postAuthRedirect] Approved user already on /home - staying put`);
      return; // Stay on current page if already on /home
    }
    
    // Not approved yet -> keep them on Waiting
    console.log(`[postAuthRedirect] User not approved - redirecting to /waiting`);
    navigate("/waiting", { replace: true });
  } catch (error) {
    console.error(`[postAuthRedirect] Error:`, error);
    // Fallback to safe page on error
    navigate("/create-profile", { replace: true });
  }
}
