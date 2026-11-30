import Link from "next/link";

type Props = {
  slug: string;
  name: string;
  memberCount: number;
};

/**
 * Port of legacy `TeamCard` (bordered, rounded card with the name as a link), made
 * more prominent: white fill, shadow, sky accent bar, hover lift. The whole card
 * is clickable via the link's stretched ::after.
 */
export default function TeamCard({ slug, name, memberCount }: Props) {
  return (
    <div className="relative rounded-lg border border-l-4 border-slate-300 border-l-sky-600 bg-white p-4 shadow-md transition hover:-translate-y-0.5 hover:border-sky-400 hover:border-l-sky-600 hover:shadow-lg">
      <h3 className="break-words text-lg font-semibold text-slate-900">
        <Link
          href={`/team/${slug}`}
          className="after:absolute after:inset-0 after:content-[''] hover:underline"
        >
          {name}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-slate-500">
        {memberCount} {memberCount === 1 ? "person" : "people"}
      </p>
    </div>
  );
}
