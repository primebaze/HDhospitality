import { getActiveJob } from "@/lib/jobs";
import ApplyView from "./ApplyView";

export default async function ApplyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ApplyView initialJob={await getActiveJob(id)} />;
}
