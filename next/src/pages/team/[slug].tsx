import { type NextPage } from "next";
import { useRouter } from "next/router";
import Head from "next/head";
import Link from "next/link";

import { trpc } from "src/utils/trpc";
import { parseSlugs, serializeSlugs } from "src/utils/teams";
import type { TimezoneGroup } from "src/utils/transform";
import Nav from "src/components/Nav";
import TimezoneColumns from "src/components/TimezoneColumns";
import MapStage from "src/components/MapStage";
import ViewToggle, { type TeamView } from "src/components/ViewToggle";

const Team: NextPage = () => {
  const router = useRouter();
  const { query } = router;
  const slug = Array.isArray(query.slug) ? query.slug[0] : query.slug;
  const teamQuery = trpc.team.getBySlug.useQuery(slug ?? "", {
    enabled: !!slug,
    retry: false,
  });
  const team = teamQuery.data;

  // Other teams shown alongside this one: /team/a?with=b,c. People on several teams show once.
  const extras = router.isReady ? parseSlugs(query.with).filter((x) => x !== slug) : [];
  const allTeams = trpc.team.list.useQuery();
  const merged = trpc.team.getMany.useQuery([slug ?? "", ...extras], {
    enabled: !!slug && extras.length > 0,
    retry: false,
    keepPreviousData: true,
  });
  const combined = extras.length > 0 ? merged.data : undefined;
  const people = combined?.people ?? team?.people ?? [];
  const timezones: TimezoneGroup[] = combined?.timezones ?? team?.timezones ?? [];

  // The map is the default view; `?view=columns` shows the timezone columns instead.
  const view: TeamView = query.view === "columns" ? "columns" : "map";
  const go = (nextView: TeamView, nextExtras: string[]) => {
    const q: Record<string, string> = {};
    if (nextView === "columns") q.view = "columns";
    if (nextExtras.length > 0) q.with = serializeSlugs(nextExtras);
    void router.replace({ pathname: `/team/${slug ?? ""}`, query: q }, undefined, { shallow: true });
  };
  const setView = (next: TeamView) => go(next, extras);

  const nameOf = (s: string) => allTeams.data?.find((t) => t.slug === s)?.name ?? s;
  const addable = (allTeams.data ?? []).filter((t) => t.slug !== slug && !extras.includes(t.slug));

  const manageButton = (
    <Link
      href={`/team/${slug ?? ""}/manage`}
      className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-gray-900/10 hover:ring-gray-900/20"
    >
      Manage team
    </Link>
  );
  // Same controls and same spot in both views, so switching views doesn't move them.
  const controls = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <ViewToggle value={view} onChange={setView} />
        {team && manageButton}
        {addable.length > 0 && extras.length < 19 && (
          <select
            aria-label="Add another team to this view"
            value=""
            onChange={(e) => e.target.value && go(view, [...extras, e.target.value])}
            className="rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-gray-900/10 hover:ring-gray-900/20"
          >
            <option value="">Add team…</option>
            {addable.map((t) => (
              <option key={t.id} value={t.slug}>
                {t.name}
              </option>
            ))}
          </select>
        )}
      </div>
      {extras.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500">Also showing:</span>
          {extras.map((x) => (
            <span
              key={x}
              className="inline-flex items-center gap-1 rounded-full bg-sky-50 py-0.5 pl-3 pr-1 font-semibold text-sky-800 ring-1 ring-sky-200"
            >
              {nameOf(x)}
              <button
                type="button"
                aria-label={`Stop showing ${nameOf(x)}`}
                title="Remove from this view"
                onClick={() => go(view, extras.filter((y) => y !== x))}
                className="rounded-full px-1.5 leading-none text-sky-700 hover:bg-sky-100"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
  const mapped = people.filter((p) => p.lat != null && p.long != null);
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
                {people.length === 0
                  ? 'No one is on this team yet. Use "Manage team" to add people.'
                  : `${mapped.length} of ${people.length} ${people.length === 1 ? "person" : "people"} on the map. ` +
                    "Edit people and pick a city to place a pin. A green ring means in working hours now."}
              </p>
            )
          }
        />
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

        {team && people.length === 0 && (
          <p className="px-6 py-12 text-center text-slate-500">
            No one is on this team yet. Use &quot;Manage team&quot; to add people.
          </p>
        )}


        <TimezoneColumns timezones={timezones} />
      </main>
    </>
  );
};

export default Team;
