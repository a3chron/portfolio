import { notFound } from "next/navigation";
import { Mdx } from "@/components/mdx";
import { allProjects } from "@/lib/content";
import "@/style/mdx.css";
import type { Metadata } from "next";
import { ProjectHeader } from "./header";

// Content only changes with a deploy; this keeps `new Date()` in it current.
export const revalidate = 86400;

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;

  const project = allProjects.find((project) => project.slug === slug);

  if (project) {
    return {
      title: project.title,
      description: project.description,
      // Unpublished entries (the Kaeru's Kitchen legal pages the app stores
      // link to, drafts) stay reachable by URL but out of search.
      ...(!project.published && { robots: { index: false, follow: true } }),
    };
  }
  return {
    title: "Untitled", // should not happen
  };
}

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return allProjects
    .filter((p) => p.published)
    .map((p) => ({
      slug: p.slug,
    }));
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const project = allProjects.find((project) => project.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <div className="bg-bg text-text">
      <ProjectHeader project={project} />

      <div className="group w-full md:w-[80dvw] max-w-5xl h-full bg-bg mx-auto mt-4">
        <article
          className={
            "px-4 py-12 md:pb-24 mx-auto text-text hover:text-hover duration-1000 text-lg font-bold prose prose-quoteless"
          }
        >
          <Mdx body={project.body} page="project" />
        </article>
      </div>
    </div>
  );
}
