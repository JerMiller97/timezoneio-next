import Link from "next/link";

import { GlobeIcon } from "src/components/icons";

type Props = {
  slug: string;
  name: string;
  memberCount: number;
};

/**
 * Port of legacy `TeamCard` (bordered, rounded card with the name as a link), made
 * more prominent: white fill, shadow, sky accent bar, hover lift. The whole card
 * opens the team's map via the link's stretched ::after (the globe hints at that);
 * the pencil on the right sits above it and opens the team's manage page.
 */
export default function TeamCard({ slug, name, memberCount }: Props) {
  return (
    <div className="relative flex items-start gap-2 rounded-lg border border-l-4 border-slate-300 border-l-sky-600 bg-white p-4 shadow-md transition hover:-translate-y-0.5 hover:border-sky-400 hover:border-l-sky-600 hover:shadow-lg">
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-lg font-semibold text-slate-900">
          <Link
            href={`/team/${slug}`}
            title="Open the team map"
            className="inline-flex items-center gap-2 after:absolute after:inset-0 after:content-[''] hover:underline"
          >
            <GlobeIcon className="h-5 w-5 shrink-0 text-sky-600" />
            <span>{name}</span>
          </Link>
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {memberCount} {memberCount === 1 ? "person" : "people"}
        </p>
      </div>
      <Link
        href={`/team/${slug}/manage`}
        title="Edit team"
        aria-label={`Edit ${name}`}
        className="relative z-10 -m-1 rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path d="M16.9 3.6a2 2 0 0 1 2.8 2.8L8 18.1 4 19l.9-4L16.9 3.6z" />
          <path d="M14.5 6l3.5 3.5" />
        </svg>
      </Link>
    </div>
  );
}
