import { useState } from "react";
import { type NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";

import { trpc } from "src/utils/trpc";
import Nav from "src/components/Nav";
import TeamCard from "src/components/TeamCard";

/** Create-team page (legacy URL: /team). */
const CreateTeam: NextPage = () => {
  const router = useRouter();
  const [name, setName] = useState("");

  const create = trpc.team.create.useMutation({
    onSuccess: (result) => {
      if (result.status === "created") {
        void router.push(`/team/${result.team.slug}?manage=1&created=1`);
      }
    },
  });

  const similar = create.data?.status === "similar" ? create.data.teams : [];
  const hasExisting = similar.length > 0;

  const submit = (allowDuplicateName: boolean) =>
    create.mutate({ name, allowDuplicateName });

  return (
    <>
      <Head>
        <title>Create your team - Timezone.io</title>
      </Head>
      <Nav />
      <main className="mx-auto max-w-xl px-6 py-12">
        <h2 className="text-2xl font-semibold">Create your team</h2>

        {create.error && (
          <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-red-700">
            {create.error.message}
          </p>
        )}

        {hasExisting && (
          <div className="mt-6">
            <p>
              We found {similar.length} existing{" "}
              {similar.length === 1 ? "team" : "teams"} with the same name. Check{" "}
              {similar.length === 1 ? "it" : "them"} out below:
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {similar.map((t) => (
                <TeamCard
                  key={t.id}
                  slug={t.slug}
                  name={t.name}
                  memberCount={t._count.members}
                />
              ))}
            </div>
          </div>
        )}

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit(hasExisting);
          }}
        >
          <p>
            {hasExisting
              ? `If ${similar.length === 1 ? "that team isn't" : "those teams aren't"} your team, hit the button below to continue!`
              : "First, name your team"}
          </p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="My awesome team"
            aria-label="Team name"
            className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2"
          />
          <p className="mt-4 text-slate-600">
            Next, we&apos;ll ask you to add your team members
          </p>
          <button
            type="submit"
            disabled={!name.trim() || create.isLoading}
            className="mt-4 rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
          >
            Let&apos;s do it
          </button>
        </form>
      </main>
    </>
  );
};

export default CreateTeam;
