import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import { trpc } from "src/utils/trpc";
import { parseSlugs, serializeSlugs } from "src/utils/teams";
import Nav from "src/components/Nav";
import TimezoneColumns from "src/components/TimezoneColumns";
import TeamPicker from "src/components/TeamPicker";

/**
 * Compare view: pick one or several teams and see them merged into one set of timezone
 * columns. The selection lives in the URL (`/teams?t=demo,design`) so it can be shared.
 */
const Teams: NextPage = () => {
  const router = useRouter();
  const slugs = router.isReady ? parseSlugs(router.query.t) : [];

  const all = trpc.team.list.useQuery();
  const merged = trpc.team.getMany.useQuery(slugs, {
    enabled: router.isReady && slugs.length > 0,
    retry: false,
    keepPreviousData: true,
  });

  const select = (next: string[]) =>
    router.replace(
      { pathname: "/teams", query: next.length ? { t: serializeSlugs(next) } : {} },
      undefined,
      { shallow: true }
    );

  const data = slugs.length > 0 ? merged.data : undefined;

  return (
    <>
      <Head>
        <title>Compare teams - Timezone.io</title>
      </Head>
      <main>
        <Nav />

        <section className="mx-auto max-w-4xl px-6 pt-8">
          <h1 className="text-2xl font-semibold">Compare teams</h1>
          <p className="mt-1 text-slate-600">
            Pick one or more teams to see everyone together. People on several teams show once.
          </p>

          {all.isLoading && <p className="mt-4 text-slate-500">Loading…</p>}
          {all.data?.length === 0 && (
            <p className="mt-4 text-slate-600">
              No teams yet.{" "}
              <Link href="/team" className="font-semibold text-sky-700">
                Create one
              </Link>
              .
            </p>
          )}

          {all.data && (
            <div className="mt-4">
              <TeamPicker teams={all.data} selected={slugs} onChange={select} />
            </div>
          )}
        </section>

        {router.isReady && slugs.length === 0 && all.data && all.data.length > 0 && (
          <p className="px-6 py-12 text-center text-slate-500">Pick a team above to get started.</p>
        )}

        {slugs.length > 0 && merged.isError && (
          <p role="alert" className="px-6 py-12 text-center text-slate-500">
            {merged.error.message}.
          </p>
        )}

        {data && (
          <>
            <p className="mt-6 text-center text-sm text-slate-500">
              {data.people.length} {data.people.length === 1 ? "person" : "people"} in{" "}
              {data.teams.length} {data.teams.length === 1 ? "team" : "teams"}
              {data.missing.length > 0 && ` (not found: ${data.missing.join(", ")})`}
            </p>
            {data.people.length === 0 ? (
              <p className="px-6 py-12 text-center text-slate-500">No one is on these teams yet.</p>
            ) : (
              <TimezoneColumns timezones={data.timezones} />
            )}
          </>
        )}
      </main>
    </>
  );
};

export default Teams;
