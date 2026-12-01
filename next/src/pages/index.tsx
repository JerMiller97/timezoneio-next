import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";

import { trpc } from "src/utils/trpc";
import Nav from "src/components/Nav";
import TeamCard from "src/components/TeamCard";

const Home: NextPage = () => {
  const teams = trpc.team.list.useQuery();

  return (
    <>
      <Head>
        <title>Timezone.io</title>
        <meta
          name="description"
          content="Easily compare local times for your entire remote team"
        />
      </Head>
      <div
        className="isolate min-h-screen bg-white"
        style={{
          backgroundImage: `radial-gradient(circle at 34% 290px, rgb(196 208 241 / 70%) 0, transparent 45%, transparent 100%)`,
        }}
      >
        <Nav />

        <main>
          <div className="relative px-6 lg:px-8">
            <div className="mx-auto max-w-3xl pt-16 pb-12 sm:pt-32 sm:pb-16">
              <h1 className="text-4xl font-bold tracking-tight sm:text-center sm:text-6xl">
                Easily compare local times for your entire remote team
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-600 sm:text-center">
                The simplest way to display and compare local times for your
                globally distributed team.
              </p>
              <div className="mt-8 flex gap-x-4 sm:justify-center">
                <Link
                  href="/team"
                  className="inline-block rounded-lg bg-sky-700 px-4 py-1.5 text-base font-semibold leading-7 text-white shadow-sm hover:bg-sky-600"
                >
                  Create a team{" "}
                  <span className="text-sky-200" aria-hidden="true">
                    &rarr;
                  </span>
                </Link>
                <Link
                  href="/map"
                  className="inline-block rounded-lg px-4 py-1.5 text-base font-semibold leading-7 text-gray-900 shadow-sm ring-1 ring-gray-900/10 hover:ring-gray-900/20"
                >
                  World map
                </Link>
              </div>
            </div>
          </div>

          <section className="mx-auto max-w-3xl px-6 pb-24 lg:px-8">
            <h2 className="mb-4 text-xl font-semibold">Your teams</h2>
            {teams.isLoading && <p className="text-slate-500">Loading…</p>}
            {teams.isError && (
              <p role="alert" className="text-red-700">
                Could not load teams: {teams.error.message}
              </p>
            )}
            {teams.data?.length === 0 && (
              <p className="text-slate-600">
                No teams yet.{" "}
                <Link href="/team" className="font-semibold text-sky-700">
                  Create your first team
                </Link>
                .
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {teams.data?.map((t) => (
                <TeamCard
                  key={t.id}
                  slug={t.slug}
                  name={t.name}
                  memberCount={t._count.members}
                />
              ))}
            </div>
          </section>
        </main>
      </div>
    </>
  );
};

export default Home;
