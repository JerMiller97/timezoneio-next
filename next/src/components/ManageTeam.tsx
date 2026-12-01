import { useState } from "react";
import Link from "next/link";
import type { User } from "@prisma/client";

import { trpc } from "src/utils/trpc";
import { sortPeople } from "src/utils/person";
import { GlobeIcon } from "src/components/icons";
import Avatar from "src/components/Avatar";
import EditPerson from "src/components/EditPerson";
import EditTeamInfo from "src/components/EditTeamInfo";

type Props = {
  team: { id: string; name: string; slug: string; people: User[] };
  /** True right after creating the team (shows the "getting started" copy). */
  justCreated?: boolean;
};

type View =
  | { kind: "list" }
  | { kind: "edit"; person: User | null }
  | { kind: "existing" }
  | { kind: "info" };

const navItem = "block w-full rounded-lg border px-4 py-2 text-center font-semibold";
const navIdle = `${navItem} border-slate-300 hover:bg-slate-50`;
// The page you are on: dimmed and not clickable, so it reads as "you are here".
const navCurrent = `${navItem} cursor-default border-slate-200 bg-slate-100 text-slate-500`;

/** Port of legacy `manageTeam`, now a page body: add, edit and remove members. */
export default function ManageTeam({ team, justCreated }: Props) {
  const utils = trpc.useContext();
  const [view, setView] = useState<View>({ kind: "list" });
  const [filter, setFilter] = useState("");

  const remove = trpc.team.removeMember.useMutation({
    onSuccess: () => utils.team.getBySlug.invalidate(),
  });

  const others = trpc.team.otherPeople.useQuery(
    { teamId: team.id },
    { enabled: view.kind === "existing" }
  );
  const addExisting = trpc.team.addExistingMember.useMutation({
    onSuccess: () => Promise.all([utils.team.getBySlug.invalidate(), utils.team.otherPeople.invalidate()]),
  });

  const needle = filter.trim().toLowerCase();
  const people = sortPeople(team.people).filter(
    (p) => !needle || (p.name ?? "").toLowerCase().includes(needle)
  );

  // Keep an edited person's form in sync with the freshest data after a save.
  const editing =
    view.kind === "edit" && view.person
      ? team.people.find((p) => p.id === view.person?.id) ?? view.person
      : null;

  // Which left-hand item is "current": editing a member counts as Members, a new person as Add.
  const section = view.kind === "edit" ? (view.person ? "list" : "add") : view.kind;
  const heading = {
    list: `Team members (${team.people.length})`,
    add: "Add a team member",
    existing: "Add someone from another team",
    info: "Team info",
  }[section];

  const nav = (key: typeof section, label: string, to: View) =>
    section === key ? (
      <button type="button" disabled aria-current="page" className={navCurrent}>
        {label}
      </button>
    ) : (
      <button type="button" onClick={() => setView(to)} className={navIdle}>
        {label}
      </button>
    );

  return (
    <div>
      <div className="mx-auto max-w-5xl gap-10 px-6 py-8 lg:grid lg:grid-cols-[20rem_1fr]">
        <header className="space-y-4">
          <h2 className="text-2xl font-semibold">
            {justCreated ? `Getting started with ${team.name}` : team.name}
          </h2>
          {justCreated ? (
            <p className="text-slate-600">
              Here you can manage your team: adding, editing and removing people as you
              need. When you&apos;re done, click Go to Team Map. To get back here, use
              the &quot;Manage team&quot; button on your team page or the pencil on the home page.
            </p>
          ) : (
            <p className="text-slate-600">Add, edit and remove members of your team here.</p>
          )}
          <nav aria-label="Manage team" className="space-y-2">
            {nav("list", "Team members", { kind: "list" })}
            {nav("add", "Add a team member", { kind: "edit", person: null })}
            {nav("existing", "Add someone from another team", { kind: "existing" })}
            {nav("info", "Edit team info", { kind: "info" })}
          </nav>
          <Link
            href={`/team/${team.slug}`}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-600"
          >
            <GlobeIcon className="h-5 w-5" />
            Go to Team Map
          </Link>
        </header>

        <section className="mt-8 lg:mt-0">
          <h3 className="mb-4 text-xl font-semibold">
            {view.kind === "edit" && view.person ? `Edit ${view.person.name ?? "person"}` : heading}
          </h3>
          {view.kind === "list" && (
            <>
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search"
                aria-label="Search team members"
                className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2"
              />
              {remove.error && (
                <p role="alert" className="mb-3 rounded-md bg-red-50 px-3 py-2 text-red-700">
                  {remove.error.message}
                </p>
              )}
              {team.people.length === 0 && (
                <p className="text-slate-600">
                  No one is on this team yet. Use &quot;Add a team member&quot; to get started.
                </p>
              )}
              <ul className="divide-y divide-slate-100">
                {people.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-3">
                    <Avatar name={p.name} color={p.avatarColor} src={p.avatar} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="truncate text-sm text-slate-500">{p.location}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setView({ kind: "edit", person: p })}
                      className="rounded-md px-2 py-1 text-sm font-semibold text-sky-700 hover:bg-sky-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={remove.isLoading}
                      onClick={() => {
                        if (
                          window.confirm(`Remove ${p.name ?? "this person"} from ${team.name}?`)
                        ) {
                          remove.mutate({ teamId: team.id, userId: p.id });
                        }
                      }}
                      className="rounded-md px-2 py-1 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}

          {view.kind === "edit" && (
            <>
              <EditPerson
                key={editing?.id ?? "new"}
                teamId={team.id}
                person={editing}
                onAdded={() => setView({ kind: "list" })}
              />
            </>
          )}

          {view.kind === "existing" && (
            <>
              <p className="mb-3 text-slate-600">
                Pick someone who is already on another team. They stay one person: edits show on
                every team they are on, and they appear once when teams are viewed together.
              </p>
              <input
                type="search"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search"
                aria-label="Search people on other teams"
                className="mb-4 w-full rounded-md border border-slate-300 px-3 py-2"
              />
              {addExisting.error && (
                <p role="alert" className="mb-3 rounded-md bg-red-50 px-3 py-2 text-red-700">
                  {addExisting.error.message}
                </p>
              )}
              {others.isLoading && <p className="text-slate-500">Loading…</p>}
              {others.data?.length === 0 && (
                <p className="text-slate-600">Everyone is already on this team.</p>
              )}
              <ul className="divide-y divide-slate-100">
                {(others.data ?? [])
                  .filter((p) => !needle || (p.name ?? "").toLowerCase().includes(needle))
                  .map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-3">
                      <Avatar name={p.name} color={p.avatarColor} src={p.avatar} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{p.name}</p>
                        <p className="truncate text-sm text-slate-500">
                          {p.location}
                          {p.teams.length > 0 && ` · ${p.teams.map((t) => t.team.name).join(", ")}`}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={addExisting.isLoading}
                        onClick={() => addExisting.mutate({ teamId: team.id, userId: p.id })}
                        className="rounded-md px-2 py-1 text-sm font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-50"
                      >
                        Add to {team.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </>
          )}

          {view.kind === "info" && (
            <>
              <EditTeamInfo id={team.id} name={team.name} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
