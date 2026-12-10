import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StoryViewer from "@/components/StoryViewer";
import { getThreadWithProducts, getThreads } from "@/lib/data/source";

export const revalidate = 60;
/** Threads published after the last build are rendered on first request. */
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await getThreads()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const res = await getThreadWithProducts(params.slug);
  return res ? { title: `${res.thread.title} — The Field Log`, description: res.thread.curatorNote } : {};
}

export default async function ThreadPage({ params }: { params: { slug: string } }) {
  const res = await getThreadWithProducts(params.slug);
  if (!res) notFound();
  return <StoryViewer thread={res.thread} products={res.products} />;
}
