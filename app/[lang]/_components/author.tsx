import Link from "next/link";
import { FOUNDER_PHOTO } from "../_lib/seo";

/** The file is a round portrait on a dark square: the circle hides the corners, the slight zoom hides the rim. */
export function FounderPhoto({ size, name }: { size: number; name: string }) {
  return (
    <span className="block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={FOUNDER_PHOTO} alt={name} width={size} height={size} className="h-full w-full scale-[1.03] object-cover" />
    </span>
  );
}

/** Who signs a post, with the way to the page that says who they are. */
export default function Author({
  name,
  role,
  bio,
  more,
  lang,
}: {
  name: string;
  role: string;
  /** With it, the closing box; without, the line under the title. */
  bio?: string;
  more?: string;
  lang: string;
}) {
  if (!bio)
    return (
      <Link href={`/${lang}/about`} rel="author" className="mt-6 inline-flex items-center gap-3 text-sm hover:underline">
        <FounderPhoto size={40} name={name} />
        <span>
          {name}
          <span className="block text-xs text-foreground/60">{role}</span>
        </span>
      </Link>
    );
  return (
    <aside className="mt-16 flex items-start gap-5 border-t border-foreground/20 pt-8">
      <FounderPhoto size={72} name={name} />
      <div className="text-sm leading-relaxed">
        <p className="text-base">{name}</p>
        <p className="mt-2 text-foreground/70">{bio}</p>
        <Link href={`/${lang}/about`} rel="author" className="mt-3 inline-block underline underline-offset-4">
          {more}
        </Link>
      </div>
    </aside>
  );
}
