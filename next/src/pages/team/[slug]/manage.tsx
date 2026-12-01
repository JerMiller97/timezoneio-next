import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import { trpc } from "src/utils/trpc";
import Nav from "src/components/Nav";
import ManageTeam from "src/components/ManageTeam";

/** Manage a team's members and info as its own page (header kept). URL: /team/<slug>/manage */
const ManageTeamPage: NextPage = () => {
  const { query } = useRouter();
  const slug = Array.isArray(query.slug) ? query.slug[0] : query.slug;
  const teamQuery = trpc.team.getBySlug.useQuery(slug ?? "", { enabled: !!slug, retry: false });
  const team = teamQuery.data;

  return (
    <>
      <Head>
        <title>{`Manage ${team?.name ?? "team"} - Timezone.io`}</title>
      </Head>
      <main>
        <Nav team={team?.name} />
        {teamQuery.isError && (
          <p className="px-6 py-12 text-center text-slate-500">
            Team not found.{" "}
            <Link href="/" className="font-semibold text-sky-700">
              Back home
            </Link>
          </p>
        )}
        {teamQuery.isLoading && <p className="px-6 py-12 text-center text-slate-500">Loading…</p>}
        {team && <ManageTeam team={team} justCreated={query.created === "1"} />}
      </main>
    </>
  );
};

export default ManageTeamPage;
