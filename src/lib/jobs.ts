import { supabase } from "@/lib/supabase";
import type { Job } from "@/app/api/jobs/route";

// Both return null when the lookup fails, so the page can fall back to loading in the browser.

export async function getActiveJobs(): Promise<Job[] | null> {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });
  if (error) { console.error("Could not load jobs:", error); return null; }
  return data;
}

export async function getActiveJob(id: string): Promise<Job | null> {
  const { data, error } = await supabase.from("jobs").select("*").eq("id", id).eq("active", true).maybeSingle();
  if (error) { console.error("Could not load job:", error); return null; }
  return data;
}
