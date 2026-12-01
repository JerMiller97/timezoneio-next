import { useState } from "react";
import { type NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";

import { trpc } from "src/utils/trpc";
import { formatClock } from "src/utils/clock";
import { useClock } from "src/components/ClockProvider";
import { formatMinutes } from "src/utils/workHours";
import Nav from "src/components/Nav";
import Avatar from "src/components/Avatar";
import EditPerson from "src/components/EditPerson";

/** Port of the legacy person page: big avatar, name, location with local time, and team links. */
const Person: NextPage = () => {
  const { query } = useRouter();
  const id = Array.isArray(query.id) ? query.id[0] : query.id;
  const personQuery = trpc.user.getById.useQuery(id ?? "", {
    enabled: !!id,
    retry: false,
  });
  const person = personQuery.data;
  const [editing, setEditing] = useState(false);

  const { now, timeFormat } = useClock();

  const title = person?.name ?? (personQuery.isError ? "Person not found" : "Loading");

  return (
    <>
      <Head>
        <title>{`${title} - Timezone.io`}</title>
      </Head>
      <main>
        <Nav />

        {personQuery.isError && (
          <p className="px-6 py-12 text-center text-slate-500">Person not found.</p>
        )}

        {person && (
          <div className="mx-auto max-w-xl px-6 py-10 text-center">
            <Avatar
              src={person.avatar}
              name={person.name}
              color={person.avatarColor}
              size={128}
              className="mx-auto"
            />

            {editing ? (
              <div className="mt-8 text-left">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="mb-4 text-sm font-semibold text-sky-700 hover:underline"
                >
                  &larr; Back to profile
                </button>
                <EditPerson key={person.id} teamId="" person={person} onAdded={() => undefined} />
              </div>
            ) : (
              <>
                <h1 className="mt-4 text-3xl font-semibold">{person.name}</h1>
                <p className="mt-2 text-slate-600">
                  {person.location ? `${person.location} · ` : ""}
                  <span className="font-medium">{formatClock(now, person.tz, timeFormat)}</span>
                </p>
                <p className="text-sm text-slate-500">{person.tz}</p>
                <p className="mt-1 text-sm text-slate-500">
                  Works {formatMinutes(person.workStart, timeFormat)} to{" "}
                  {formatMinutes(person.workEnd, timeFormat)} (local)
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-2">
                  {person.teams.map((t) => (
                    <Link
                      key={t.id}
                      href={`/team/${t.slug}`}
                      className="rounded-lg px-3 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-gray-900/10 hover:ring-gray-900/20"
                    >
                      {t.name}
                    </Link>
                  ))}
                  {person.teams.length === 0 && (
                    <p className="text-sm text-slate-500">Not on any team.</p>
                  )}
                </div>

                <p className="mt-6">
                  <button
                    type="button"
                    onClick={() => setEditing(true)}
                    className="text-sm font-semibold text-sky-700 hover:underline"
                  >
                    Edit profile
                  </button>
                </p>
              </>
            )}
          </div>
        )}
      </main>
    </>
  );
};

export default Person;
