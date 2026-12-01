import { useEffect, useState } from "react";
import { type NextPage } from "next";
import { useRouter } from "next/router";
import Head from "next/head";

import { trpc } from "src/utils/trpc";
import type { TimezoneGroup } from "src/utils/transform";
import Nav from "src/components/Nav";
import TimezoneColumns from "src/components/TimezoneColumns";
import MapStage from "src/components/MapStage";
import ViewToggle, { type TeamView } from "src/components/ViewToggle";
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

  // The map is the default view; `?view=columns` shows the timezone columns instead.
  const view: TeamView = query.view === "columns" ? "columns" : "map";
  const setView = (next: TeamView) =>
    void router.replace(
      { pathname: `/team/${slug ?? ""}`, query: next === "columns" ? { view: "columns" } : {} },
      undefined,
      { shallow: true }
    );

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

  const manageButton = (
    <button
      type="button"
      onClick={() => setManageOpen(true)}
      className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-gray-900/10 hover:ring-gray-900/20"
    >
      Manage team
    </button>
  );
  // Same controls and same spot in both views, so switching views doesn't move them.
  const controls = (
    <div className="flex flex-wrap items-center gap-3">
      <ViewToggle value={view} onChange={setView} />
      {team && manageButton}
    </div>
  );
  const mapped = (team?.people ?? []).filter((p) => p.lat != null && p.long != null);
  const title = (
    <Head>
      <title>{`${team?.name ?? (teamQuery.isError ? "Team not found" : "Loading")} - Timezone.io`}</title>
      <meta name="description" content={`${team?.name ?? "Team"} on Timezone.io`} />
    </Head>
  );

  if (view === "map") {
    return (
      <>
        {title}
        <MapStage
          people={mapped}
          navTeam={team?.name}
          panel={
            teamQuery.isError ? (
              <p className="text-slate-600">Team not found.</p>
            ) : (
              controls
            )
          }
          footer={
            team && (
              <p>
                {team.people.length === 0
                  ? 'No one is on this team yet. Use "Manage team" to add people.'
                  : `${mapped.length} of ${team.people.length} ${team.people.length === 1 ? "person" : "people"} on the map. ` +
                    "Edit people and pick a city to place a pin. A green ring means in working hours now."}
              </p>
            )
          }
        />
        {team && manageOpen && (
          <ManageTeam team={team} justCreated={justCreated} onClose={closeManage} />
        )}
      </>
    );
  }

  return (
    <>
      {title}
      <main>
        <div className="pb-3">
          <Nav team={team?.name} />
        </div>

        {/* Mirrors the floating panel on the map view (same offsets, size and padding). */}
        <div className="p-4">
          <div className="max-w-xl rounded-xl bg-white/90 p-4 shadow-lg ring-1 ring-slate-200">
            {teamQuery.isError ? <p className="text-slate-600">Team not found.</p> : controls}
          </div>
        </div>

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
