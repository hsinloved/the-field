import EntryView from "@/components/EntryView";
import { getThreads } from "@/lib/data/source";

/** Re-fetch content from the CMS at most once a minute. */
export const revalidate = 60;

export default async function Home() {
  const threads = await getThreads();
  return <EntryView threads={threads} />;
}
