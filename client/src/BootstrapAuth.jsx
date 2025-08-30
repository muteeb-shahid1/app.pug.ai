// src/BootstrapAuth.jsx
import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { getAdditionalUserInfo, fetchSignInMethodsForEmail } from "firebase/auth";
import { consumeGoogleRedirect, getGoogleIntent, clearGoogleIntent } from "./auth/googleSignIn";
import { postAuthRedirect } from "./auth/postAuthRedirect";
import { auth } from "./firebase";

export default function BootstrapAuth() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Skip auth redirects for specific paths where we want to allow unauthenticated access
    const allowedPaths = ["/signup", "/login", "/invite", "/reset", "/reset/confirm"];
    if (allowedPaths.includes(location.pathname)) {
      console.log(`[BootstrapAuth] Skipping auth check for allowed path: ${location.pathname}`);
      return;
    }

    console.log(`[BootstrapAuth] Running auth check for path: ${location.pathname}`);
    
    let alive = true;
    (async () => {
      try {
        // First check if user is already authenticated
        const currentUser = auth.currentUser;
        if (currentUser) {
          console.log(`[BootstrapAuth] User already authenticated: ${currentUser.uid}`);
          // Clear any pending Google intent
          clearGoogleIntent();
          
          // Already authenticated, so redirect to appropriate page
          await postAuthRedirect(navigate, currentUser.uid, false, location.pathname);
          return;
        }
        
        console.log(`[BootstrapAuth] No current user, checking for Google redirect result`);
        const result = await consumeGoogleRedirect();
        
        if (!alive) return;
        
        // If we have no result but have an intent, we might have had an error in the Google redirect
        const intent = getGoogleIntent();
        
        if (!result) {
          console.log(`[BootstrapAuth] No redirect result, intent=${intent}`);
          // Only redirect to login/signup if there was definitely an intent to sign in
          // This avoids redirect loops when we're not actually coming back from a Google auth flow
          if (intent && !currentUser) {
            // There was an attempt to sign in, but something failed and we have no current user
            console.log(`[BootstrapAuth] Failed sign-in attempt, redirecting to ${intent === "signup" ? "/signup" : "/login"}`);
            clearGoogleIntent();
            navigate(intent === "signup" ? "/signup" : "/login", { replace: true });
          }
          return;
        }

        const user = result.user;
        console.log(`[BootstrapAuth] Got Google redirect result for user: ${user.uid}`);
        
        const info = getAdditionalUserInfo(result);
        const isNew = !!info?.isNewUser;
        console.log(`[BootstrapAuth] Is new user: ${isNew}`);
        
        clearGoogleIntent();

        if (intent === "signup" || isNew) {
          console.log(`[BootstrapAuth] Signup intent or new user, redirecting to /create-profile`);
          navigate("/create-profile", { replace: true });
          return;
        }
        
        await postAuthRedirect(navigate, user.uid, false, location.pathname);
      } catch (err) {
        console.error(`[BootstrapAuth] Error:`, err);
        // Surface helpful errors back to the page
        let message = err?.message || "Google sign-in failed.";
        try {
          if (err?.code === "auth/account-exists-with-different-credential" && err?.customData?.email) {
            const methods = await fetchSignInMethodsForEmail(auth, err.customData.email);
            const m = methods?.[0] || "another method";
            message = `This email is already registered with ${m}. Sign in with ${m} first, then link Google from your profile settings.`;
          } else if (err?.code === "auth/operation-not-supported-in-this-environment") {
            message = "Your browser blocked sign-in storage (often Safari Private mode). Please use normal mode or another browser.";
          }
        } catch {}
        try { sessionStorage.setItem("authError", message); } catch {}
        const intent = getGoogleIntent();
        clearGoogleIntent();
        navigate(intent === "signup" ? "/signup" : "/login", { replace: true });
      }
    })();
    return () => { alive = false; };
  }, [navigate, location.pathname]);

  return null;
}
