import { getActiveJobs } from "@/lib/jobs";
import CareersView from "./CareersView";

// Jobs are part of the page itself, so they show straight away. The page refreshes when a
// job is changed in admin (see api/jobs) and at least once a minute.
export const revalidate = 60;

export default async function CareersPage() {
  return <CareersView initialJobs={await getActiveJobs()} />;
}
