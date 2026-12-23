import "server-only";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export type BlogPostMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  /** The last real change to the text, when there was one: what Google is told, never the date shown. */
  updated?: string;
  category: string;
  locale: string;
  image?: string;
  readingTime: number;
  quickAnswer?: string;
  /** The service page it leads to (`services/<slug>`), which lists it back. */
  service?: string;
};

export type BlogPost = BlogPostMeta & {
  content: string;
};

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export function getAllPosts(locale: string): BlogPostMeta[] {
  const dir = path.join(BLOG_DIR, locale);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((filename) => {
      const raw = fs.readFileSync(path.join(dir, filename), "utf-8");
      const { data } = matter(raw);
      return {
        slug: data.slug as string,
        title: data.title as string,
        description: data.description as string,
        date: data.date as string,
        updated: data.updated as string | undefined,
        category: data.category as string,
        locale: data.locale as string,
        image: data.image as string | undefined,
        readingTime: (data.readingTime as number) ?? 5,
        quickAnswer: data.quickAnswer as string | undefined,
        service: data.service as string | undefined,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(
  locale: string,
  slug: string
): BlogPost | null {
  const dir = path.join(BLOG_DIR, locale);
  if (!fs.existsSync(dir)) return null;

  for (const filename of fs.readdirSync(dir)) {
    if (!filename.endsWith(".mdx")) continue;
    const raw = fs.readFileSync(path.join(dir, filename), "utf-8");
    const { data, content } = matter(raw);
    if (data.slug === slug) {
      return {
        slug: data.slug as string,
        title: data.title as string,
        description: data.description as string,
        date: data.date as string,
        updated: data.updated as string | undefined,
        category: data.category as string,
        locale: data.locale as string,
        image: data.image as string | undefined,
        readingTime: (data.readingTime as number) ?? 5,
        quickAnswer: data.quickAnswer as string | undefined,
        service: data.service as string | undefined,
        content,
      };
    }
  }
  return null;
}

/** The blog is in Portuguese only (2026-12-23): `/en/blog` and its posts redirect in `next.config.ts`. */
export const BLOG_LOCALE = "pt";
/** Where the language switch leads from any blog page. */
export const BLOG_ELSEWHERE = { en: "/en" };

/** What to read after a post: the ones about the same service, then the newest, so there are always two. */
export function nextPosts(post: BlogPostMeta): BlogPostMeta[] {
  const others = getAllPosts(post.locale).filter((p) => p.slug !== post.slug);
  const same = others.filter((p) => p.service && p.service === post.service);
  return [...same, ...others.filter((p) => !same.includes(p))].slice(0, Math.max(2, Math.min(same.length, 3)));
}
