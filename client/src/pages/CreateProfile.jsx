// src/pages/CreateProfile.jsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import OmbreBackground from "../components/OmbreBackground";
import BackButton from "../components/BackButton";
import { auth, db, storage } from "../firebase";
import { ref as storageRefFn, uploadBytesResumable, getDownloadURL } from "firebase/storage";

export default function CreateProfile() {
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [uid, setUid] = useState(null);

  const [form, setForm] = useState({ name: "", role: "", company: "", bio: "" });

  const [photoURL, setPhotoURL] = useState("");       // 1x URL
  const [photoURL2x, setPhotoURL2x] = useState("");   // 2x URL (optional)
  const [filePreview, setFilePreview] = useState(""); // local preview

  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [imgErr, setImgErr] = useState("");
  const [showNote, setShowNote] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login", { replace: true });
        return;
      }
      setUid(user.uid);

      const profileRef = doc(db, "profiles", user.uid);
      const snap = await getDoc(profileRef);

      if (snap.exists()) {
        const status = snap.data()?.status || {};
        navigate(status.approved ? "/home" : "/profile-status", { replace: true });
        return;
      }

      setForm((prev) => ({ ...prev, name: user.displayName || "" }));
      setChecking(false);
    });
    return () => unsub();
  }, [navigate]);

  useEffect(() => () => { if (filePreview) URL.revokeObjectURL(filePreview); }, [filePreview]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // ---------- Image upload ----------
  const onPickFile = (e) => {
    setImgErr("");
    const file = e.target.files?.[0];
    if (!file) return;

    const valid = ["image/jpeg", "image/png", "image/webp"];
    if (!valid.includes(file.type)) {
      setImgErr("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImgErr("Image must be ≤ 5 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setFilePreview(previewUrl);
    uploadImage(file);
  };

  async function resizeToSquare(file, size = 1024, quality = 0.92) {
    const img = await new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.src = URL.createObjectURL(file);
    });

    const side = Math.min(img.width, img.height);
    const sx = Math.floor((img.width - side) / 2);
    const sy = Math.floor((img.height - side) / 2);

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
    return new File([blob], `avatar_${size}.jpg`, { type: "image/jpeg" });
  }

  const uploadImage = async (file) => {
    if (!uid) return;
    setUploading(true);
    setUploadPct(0);
    setImgErr("");

    try {
      const file1x = await resizeToSquare(file, 512, 0.92);
      const file2x = await resizeToSquare(file, 1024, 0.92);

      const r1 = storageRefFn(storage, `avatars/${uid}/avatar@1x.jpg`);
      const r2 = storageRefFn(storage, `avatars/${uid}/avatar@2x.jpg`);

      const t1 = uploadBytesResumable(r1, file1x, { contentType: "image/jpeg", cacheControl: "public,max-age=3600" });
      const t2 = uploadBytesResumable(r2, file2x, { contentType: "image/jpeg", cacheControl: "public,max-age=3600" });

      const runTask = (task, base) =>
        new Promise((resolve, reject) => {
          task.on(
            "state_changed",
            (s) => {
              const pct = Math.round((s.bytesTransferred / s.totalBytes) * 50);
              setUploadPct(base + pct);
            },
            reject,
            resolve
          );
        });

      await runTask(t1, 0);
      await runTask(t2, 50);

      const [url1, url2] = await Promise.all([getDownloadURL(r1), getDownloadURL(r2)]);
      setPhotoURL(url1);
      setPhotoURL2x(url2);
    } catch (e) {
      setImgErr(e?.message || "Upload failed. Try a different image.");
    } finally {
      setUploading(false);
    }
  };
  // -----------------------------------

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    try {
      await setDoc(doc(db, "profiles", user.uid), {
        uid: user.uid,
        displayName: form.name,
        role: form.role,
        company: form.company,
        bio: form.bio,
        photoURL,
        photoURL2x: photoURL2x || undefined,
        email: user.email || "",
        status: {
          accountCreated: true,
          inviteCodeVerified: true,
          profileCompleted: true,
          underReview: true,
          approved: false,
        },
        createdAt: new Date(),
      });
      setShowNote(true);
      setTimeout(() => navigate("/profile-status", { replace: true }), 800);
    } catch (err) {
      console.error("Profile creation failed:", err);
    }
  };

  if (checking) {
    return (
      <OmbreBackground>
        <BackButton />
      </OmbreBackground>
    );
  }

  return (
    <OmbreBackground showCornerToggle={false}>
      <BackButton />

      <div className="w-full max-w-lg px-4 text-ink mx-auto ">
        {/* Heading — match signup/login */}
        <div className="text-center mb-6">
          <h2 className="text-3xl font-extrabold">PUG.ai</h2>
          <h1 className="text-2xl font-bold mt-2">Create your profile</h1>
          <p className="text-xs text-ink-muted mt-1">Tell us a bit about you.</p>
        </div>

        {/* Glass card (theme-aware) */}
        <div className="glass p-8 mt-4 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                className="input-underline w-full h-12 bg-transparent border-b outline-none placeholder:text-ink/60 text-ink"
                autoComplete="name"
                placeholder="Your name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Role</label>
              <input
                type="text"
                name="role"
                value={form.role}
                onChange={handleChange}
                className="input-underline w-full h-12 bg-transparent border-b outline-none placeholder:text-ink/60 text-ink"
                placeholder="e.g., Product Manager"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Company</label>
              <input
                type="text"
                name="company"
                value={form.company}
                onChange={handleChange}
                className="input-underline w-full h-12 bg-transparent border-b outline-none placeholder:text-ink/60 text-ink"
                placeholder="e.g., Acme Inc."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink mb-1">Bio</label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                className="input-underline w-full min-h-[110px] bg-transparent border-b outline-none placeholder:text-ink/60 text-ink resize-y"
                placeholder="A short intro about you"
                required
              />
            </div>

            {/* Profile image upload */}
            <div className="text-center">
              <label className="block text-sm font-medium text-ink mb-2">Profile image</label>

              <div className="flex flex-col items-center gap-3">
                <img
                  src={filePreview || photoURL || "https://placehold.co/256?text=Image"}
                  srcSet={
                    filePreview
                      ? undefined
                      : photoURL2x
                      ? `${photoURL} 1x, ${photoURL2x} 2x`
                      : undefined
                  }
                  width={112}
                  height={112}
                  alt="Profile Preview"
                  className="w-28 h-28 rounded-full object-cover bd"
                />

                <div className="flex items-center gap-2">
                  <label className="pill-toggle cursor-pointer">
                    <input type="file" accept="image/*" onChange={onPickFile} className="hidden" />
                    Choose image
                  </label>
                  {uploading && <span className="text-xs text-ink-muted">{uploadPct}%</span>}
                </div>

                {imgErr && <p className="text-red-500 text-xs">{imgErr}</p>}
                {!uploading && photoURL && (
                  <p className="text-xs" style={{ color: "var(--match-text)" }}>
                    Image uploaded ✓
                  </p>
                )}
              </div>
            </div>

            <button type="submit" className="btn-soft">Submit profile</button>
          </form>
        </div>

        {showNote && (
          <div className="mt-4 p-3 rounded bg-chip bd text-ink text-center font-semibold">
            Profile submitted! Redirecting…
          </div>
        )}
      </div>
    </OmbreBackground>
  );
}
