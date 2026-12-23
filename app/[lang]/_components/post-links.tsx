import Link from "next/link";

export type PostLink = { slug: string; title: string; description: string };

/** Posts as plain links with their title: after a post, and on the page of the service they are about. */
export default function PostLinks({ posts, lang }: { posts: PostLink[]; lang: string }) {
  return (
    <ul className="divide-y divide-muted/20 border-y border-muted/20">
      {posts.map((p) => (
        <li key={p.slug} className="py-6">
          <Link href={`/${lang}/blog/${p.slug}`} className="text-lg font-light underline underline-offset-4 hover:text-muted">
            {p.title}
          </Link>
          <p className="mt-2 text-base leading-relaxed text-muted">{p.description}</p>
        </li>
      ))}
    </ul>
  );
}
