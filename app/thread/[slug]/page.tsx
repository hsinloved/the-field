import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoryViewer from "@/components/StoryViewer";
import { THREADS, getThread } from "@/lib/data/threads";

export function generateStaticParams() {
  return THREADS.map((t) => ({ slug: t.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const t = getThread(params.slug);
  return t ? { title: `${t.title} — The Field Log`, description: t.curatorNote } : {};
}

export default function ThreadPage({ params }: { params: { slug: string } }) {
  const thread = getThread(params.slug);
  if (!thread) notFound();
  return <StoryViewer thread={thread} />;
}
