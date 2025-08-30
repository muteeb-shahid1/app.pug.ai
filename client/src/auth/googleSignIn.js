// // src/auth/googleSignIn.js
// import {
//   signInWithPopup,
//   signInWithRedirect,
//   getRedirectResult,
//   fetchSignInMethodsForEmail,
// } from "firebase/auth";
// import { auth, googleProvider } from "../firebase";

// /**
//  * Call this once in Login/SignUp (e.g., in useEffect) to finish a redirect flow.
//  */
// export async function handleGoogleRedirectResult(onSuccess, onError) {
//   try {
//     const result = await getRedirectResult(auth);
//     if (result?.user) onSuccess?.(result.user, result);
//   } catch (err) {
//     onError?.(err);
//   }
// }

// /**
//  * Main entry for the Google button.
//  * Desktop: popup
//  * Mobile/small screens: redirect (page reload; finish with handleGoogleRedirectResult)
//  */
// export async function signInWithGoogle(onSuccess, onError) {
//   try {
//     const isSmallScreen =
//       typeof window !== "undefined" &&
//       window.matchMedia("(max-width: 768px)").matches;

//     if (isSmallScreen) {
//       await signInWithRedirect(auth, googleProvider);
//       return; // the result will be handled by handleGoogleRedirectResult()
//     }

//     // Desktop popup
//     const result = await signInWithPopup(auth, googleProvider);
//     onSuccess?.(result.user, result);
//   } catch (err) {
//     // This email already exists with another provider (e.g., password)
//     if (
//       err?.code === "auth/account-exists-with-different-credential" &&
//       err?.customData?.email
//     ) {
//       try {
//         const methods = await fetchSignInMethodsForEmail(
//           auth,
//           err.customData.email
//         );
//         onError?.(
//           new Error(
//             `This email is already registered with ${methods[0]}. Please sign in using that method, then link Google from your profile settings.`
//           )
//         );
//       } catch (e) {
//         onError?.(err);
//       }
//       return;
//     }
//     onError?.(err);
//   }
// }

// src/auth/googleSignIn.js
import {
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  fetchSignInMethodsForEmail,
} from "firebase/auth";
import { auth, googleProvider } from "../firebase";

/** Simple mobile detection (keeps desktop popup behavior unchanged) */
function isMobileWeb() {
  // Force popup flow on pug.ai domain
  if (typeof window !== "undefined" && window.location.hostname.includes('pug.ai')) {
    return false;
  }
  
  // Original mobile detection for other domains
  if (typeof navigator === "undefined") return false;
  return /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

/** Track intent so we know if user tapped "Sign up with Google" or "Continue with Google" */
export function setGoogleIntent(intent /* 'signup' | 'login' */) {
  try {
    sessionStorage.setItem("googleIntent", intent);
  } catch {}
}
export function getGoogleIntent() {
  try {
    return sessionStorage.getItem("googleIntent") || "login";
  } catch {
    return "login";
  }
}
export function clearGoogleIntent() {
  try {
    sessionStorage.removeItem("googleIntent");
  } catch {}
}

/**
 * Desktop -> popup; Mobile -> redirect.
 * onSuccess(user, result) fires on desktop popup only.
 * On mobile, we redirect and finish later in a global handler.
 */
export async function signInWithGoogle(onSuccess, onError, intent = "login") {
  try {
    setGoogleIntent(intent);

    if (isMobileWeb()) {
      await signInWithRedirect(auth, googleProvider);
      return; // returns to app; result handled globally
    }

    // Desktop popup
    // const result = await signInWithPopup(auth, googleProvider);
    // onSuccess?.(result.user, result);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onSuccess?.(result.user, result);
    } catch (err) {
      if (
        err?.code === "auth/account-exists-with-different-credential" &&
        err?.customData?.email
      ) {
        try {
          const methods = await fetchSignInMethodsForEmail(
            auth,
            err.customData.email
          );
          onError?.(
            new Error(
              `This email is already registered with ${methods[0]}. Please sign in using that method, then link Google from your profile settings.`
            )
          );
        } catch {
          onError?.(err);
        }
        return;
      }
      onError?.(err);
    }
  } catch (err) {
    onError?.(err);
  }
}

/** One-time consumer: call once when the app loads to finish a redirect (mobile). */
export async function consumeGoogleRedirect() {
  try {
    const result = await getRedirectResult(auth); // null if not a redirect return
    return result;
  } catch (error) {
    throw error;
  }
}

/* ---------- Compatibility shims so your pages still compile ---------- */
/** Old code sometimes imported these. Safe no-ops that won’t break anything. */
export async function handleGoogleRedirectResult() {
  // We now handle redirects globally; leaving this so old imports don't fail builds.
  return null;
}
export function isPendingRedirect() {
  // Let pages show a spinner while we're away redirecting
  try {
    return !!sessionStorage.getItem("googleIntent");
  } catch {
    return false;
  }
}
