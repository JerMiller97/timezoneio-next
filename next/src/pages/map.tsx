import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import { trpc } from "src/utils/trpc";
import { parseSlugs, serializeSlugs } from "src/utils/teams";
import MapStage from "src/components/MapStage";
import TeamPicker from "src/components/TeamPicker";

/**
 * Full-window world map of where people are. `/map?t=a,b` limits it to some teams; with no
 * selection it shows everyone on every team. People appear once a city has been picked for them.
 */
const MapPage: NextPage = () => {
  const router = useRouter();
  const chosen = router.isReady ? parseSlugs(router.query.t) : [];

  const all = trpc.team.list.useQuery();
  const slugs = chosen.length > 0 ? chosen : (all.data ?? []).map((t) => t.slug);
  const merged = trpc.team.getMany.useQuery(slugs, {
    enabled: router.isReady && slugs.length > 0,
    retry: false,
    keepPreviousData: true,
  });

  const select = (next: string[]) =>
    router.replace(
      { pathname: "/map", query: next.length ? { t: serializeSlugs(next) } : {} },
      undefined,
      { shallow: true }
    );

  const people = merged.data?.people ?? [];
  const mapped = people.filter((p) => p.lat != null && p.long != null);
  const unmapped = people.filter((p) => p.lat == null || p.long == null);

  return (
    <>
      <Head>
        <title>Map - Timezone.io</title>
      </Head>
      <MapStage
        people={mapped}
        panel={
          <>
            <p className="mb-2 text-sm text-slate-600">
              {chosen.length > 0 ? "Showing the selected teams." : "Showing everyone on every team."}
            </p>
            {all.data?.length === 0 ? (
              <p className="text-slate-600">
                No teams yet.{" "}
                <Link href="/team" className="font-semibold text-sky-700">
                  Create one
                </Link>
                .
              </p>
            ) : (
              all.data && <TeamPicker teams={all.data} selected={chosen} onChange={select} />
            )}
            {merged.isError && (
              <p role="alert" className="mt-2 text-sm text-slate-500">
                {merged.error.message}.
              </p>
            )}
          </>
        }
        footer={
          merged.data && (
            <>
              <p>
                {mapped.length} of {people.length} {people.length === 1 ? "person" : "people"} on the map.
                A green ring means in working hours now.
              </p>
              {unmapped.length > 0 && (
                <p className="mt-1">
                  No city yet:{" "}
                  {unmapped.map((p, i) => (
                    <span key={p.id}>
                      {i > 0 && ", "}
                      <Link href={`/person/${p.id}`} className="font-semibold text-sky-700">
                        {p.name}
                      </Link>
                    </span>
                  ))}
                  . Edit them and pick a city to place a pin.
                </p>
              )}
            </>
          )
        }
      />
    </>
  );
};

export default MapPage;
