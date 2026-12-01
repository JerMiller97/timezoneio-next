import Link from "next/link";
import Image from "next/image";

import NavClocks from "src/components/NavClocks";

type Props = {
  team?: string;
};

/** Logo and a Home link, the team name when on a team page, and the clocks. Pages link to each other from the home page. */
export default function Nav({ team }: Props) {
  return (
    <div className="px-6 pt-6 lg:px-8">
      <nav className="flex min-h-9 flex-wrap items-center justify-between gap-y-3" aria-label="Global">
        <div className="flex min-w-0 items-center">
          <Link href="/" className="-m-1.5 p-1.5">
            <span className="sr-only">Timezone.io</span>
            <Image
              width={32}
              height={32}
              className="h-8"
              src="/static/brand/icon-192.png"
              alt="Timezone.io Logo"
            />
          </Link>
          <Link
            href="/"
            className="ml-2 rounded-md px-2 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            Home
          </Link>
          {team && <h1 className="ml-2 truncate text-lg font-medium">{team}</h1>}
        </div>
        <NavClocks />
      </nav>
    </div>
  );
}
