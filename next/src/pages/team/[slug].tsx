import { useEffect, useState } from "react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import Head from "next/head";

import { trpc } from "src/utils/trpc";
import type { TimezoneGroup } from "src/utils/transform";
import Nav from "src/components/Nav";
import TimezoneColumns from "src/components/TimezoneColumns";
import ManageTeam from "src/components/ManageTeam";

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

        <TimezoneColumns timezones={timezones} />
      </main>
    </>
  );
};

export default Team;
