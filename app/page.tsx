import EntryView from "@/components/EntryView";
import { THREADS } from "@/lib/data/threads";

export default function Home() {
  return <EntryView threads={THREADS} />;
}
