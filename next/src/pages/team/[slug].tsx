import { useEffect, useState } from "react";
import { type NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import Head from "next/head";

import { trpc } from "src/utils/trpc";
import type { TimezoneGroup } from "src/utils/transform";
import { getMostPopularCity } from "src/utils/groups";
import Nav from "src/components/Nav";
import Avatar from "src/components/Avatar";
import ManageTeam from "src/components/ManageTeam";
import { useClock } from "src/components/ClockProvider";
import { formatClockAtOffset } from "src/utils/clock";

const Team: NextPage = () => {
  const router = useRouter();
  const { query } = router;
  const slug = Array.isArray(query.slug) ? query.slug[0] : query.slug;
  const teamQuery = trpc.team.getBySlug.useQuery(slug ?? "", {
    enabled: !!slug,
    retry: false,
  });
  const team = teamQuery.data;
  const timezones: TimezoneGroup[] = team?.timezones || [];

  const [manageOpen, setManageOpen] = useState(false);
  const justCreated = query.created === "1";
  // Opened from the create-team page (?manage=1&created=1).
  useEffect(() => {
    if (router.isReady && query.manage === "1") setManageOpen(true);
  }, [router.isReady, query.manage]);

  const closeManage = () => {
    setManageOpen(false);
    if (slug) void router.replace(`/team/${slug}`, undefined, { shallow: true });
  };

  const { now, timeFormat } = useClock();

  return (
    <>
      <Head>
        <title>{`${team?.name ?? (teamQuery.isError ? "Team not found" : "Loading")} - Timezone.io`}</title>
        <meta name="description" content={`${team?.name ?? "Team"} on Timezone.io`} />
      </Head>
      <main>
        <Nav team={team?.name} />

        {teamQuery.isError && (
          <p className="px-6 py-12 text-center text-slate-500">
            Team not found.
          </p>
        )}

        {team && (
          <div className="flex justify-end px-6 pt-4">
            <button
              type="button"
              onClick={() => setManageOpen(true)}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-gray-900/10 hover:ring-gray-900/20"
            >
              Manage team
            </button>
          </div>
        )}

        {team && team.people.length === 0 && (
          <p className="px-6 py-12 text-center text-slate-500">
            No one is on this team yet. Use &quot;Manage team&quot; to add people.
          </p>
        )}

        {team && manageOpen && (
          <ManageTeam team={team} justCreated={justCreated} onClose={closeManage} />
        )}

        <div className="flex-cols flex justify-center gap-4 px-6 py-6">
          {timezones.map((t) => (
            <div key={t.utcOffset} className="w-24 text-center">
              <h2 className="font-medium">
                {formatClockAtOffset(now, t.utcOffset, timeFormat)}
              </h2>
              <p className="mw-full h-5 truncate text-xs text-slate-500">
                {getMostPopularCity(t.people)}
              </p>
              <div className="mt-4">
                {t.people.map((p) => (
                  <Link
                    key={p.id}
                    href={`/person/${p.id}`}
                    className="my-2 block rounded-lg hover:bg-slate-50"
                  >
                    <Avatar
                      src={p.avatar}
                      name={p.name}
                      color={p.avatarColor}
                      size={64}
                      className="mx-auto"
                    />
                    <div className="mt-1 h-5 overflow-hidden text-ellipsis text-sm text-slate-600">
                      {p.name}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
};

export default Team;
