// src/supabaseClient.js
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://plaamekjtlxmylapsrur.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsYWFtZWtqdGx4bXlsYXBzcnVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ0MTI5NzgsImV4cCI6MjA2OTk4ODk3OH0.g7uxphlWqfgAIvM-wxh6VoL-_jp-amFWzsrIrkIRbIM";

export const supabase = createClient(supabaseUrl, supabaseKey);
