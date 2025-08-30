import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import path from "path";

// ✅ Your Supabase credentials
const supabaseUrl = "https://plaamekjtlxmylapsrur.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsYWFtZWtqdGx4bXlsYXBzcnVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ0MTI5NzgsImV4cCI6MjA2OTk4ODk3OH0.g7uxphlWqfgAIvM-wxh6VoL-_jp-amFWzsrIrkIRbIM"; // TEMPORARY use service_role key for testing
const supabase = createClient(supabaseUrl, supabaseKey);

// ✅ Authenticate user (only needed if not using service role key)
async function login() {
  const { error } = await supabase.auth.signInWithPassword({
    email: "navyasreearugonda@gmail.com",
    password: "navya30",
  });
  if (error) console.error("Login failed:", error.message);
}

// ✅ Actual upload
async function testUpload() {
  const filePath = path.join(process.cwd(), "test-image.jpg");
  const file = fs.readFileSync(filePath);

  const { data, error } = await supabase.storage
    .from("profile-images")
    .upload("test-folder/testimage-" + Date.now() + ".jpg", file, {
      contentType: "image/jpeg",
      upsert: false,
    });

  if (error) {
    console.error("Upload error:", error);
  } else {
    console.log("Upload success:", data);
  }
}

await testUpload();
