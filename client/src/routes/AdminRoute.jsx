import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";
import { ADMIN_UID } from "../config/admin";

export default function AdminRoute({ children }) {
  const [checking, setChecking] = useState(true);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    const off = onAuthStateChanged(auth, (u) => {
      setOk(!!u && u.uid === ADMIN_UID);
      setChecking(false);
    });
    return () => off();
  }, []);

  if (checking) return null;            // or a spinner
  return ok ? children : <Navigate to="/home" replace />;
}
