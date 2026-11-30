import { useState } from "react";
import type { User } from "@prisma/client";

import { trpc } from "src/utils/trpc";
import { sortPeople } from "src/utils/person";
import Avatar from "src/components/Avatar";
import EditPerson from "src/components/EditPerson";
import EditTeamInfo from "src/components/EditTeamInfo";

type Props = {
  team: { id: string; name: string; people: User[] };
  /** True right after creating the team (shows the "getting started" copy). */
  justCreated?: boolean;
  onClose: () => void;
};

type View =
  | { kind: "list" }
  | { kind: "edit"; person: User | null }
  | { kind: "info" };

const secondary =
  "w-full rounded-lg border border-slate-300 px-4 py-2 font-semibold hover:bg-slate-50";

/** Port of legacy `manageTeam`: full-screen panel to add, edit and remove members. */
export default function ManageTeam({ team, justCreated, onClose }: Props) {
  const utils = trpc.useContext();
  const [view, setView] = useState<View>({ kind: "list" });
  const [filter, setFilter] = useState("");

  const remove = trpc.team.removeMember.useMutation({
    onSuccess: () => utils.team.getBySlug.invalidate(),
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

  const back = (
    <button
      type="button"
      onClick={() => setView({ kind: "list" })}
      className="mb-4 text-sm font-semibold text-sky-700 hover:underline"
    >
      &larr; Back to team members
    </button>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Manage ${team.name}`}
      className="fixed inset-0 z-20 overflow-y-auto bg-white"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute right-4 top-4 rounded-full p-2 text-2xl leading-none text-slate-500 hover:bg-slate-100"
      >
        &times;
      </button>

      <div className="mx-auto max-w-5xl gap-10 px-6 py-10 lg:grid lg:grid-cols-[20rem_1fr]">
        <header className="space-y-4">
          <h2 className="text-2xl font-semibold">
            {justCreated ? `Getting started with ${team.name}` : team.name}
          </h2>
          {justCreated ? (
            <p className="text-slate-600">
              Here you can manage your team: adding, editing and removing people as you
              need. When you&apos;re done, click the button below or the X at the top
              right. To get back here, use the &quot;Manage team&quot; button on your
              team page.
            </p>
          ) : (
            <p className="text-slate-600">Add, edit and remove members of your team here.</p>
          )}
          <button
            type="button"
            onClick={() => setView({ kind: "edit", person: null })}
            className="w-full rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-600"
          >
            Add a team member
          </button>
          <button type="button" onClick={() => setView({ kind: "info" })} className={secondary}>
            Edit team info
          </button>
          <button type="button" onClick={onClose} className={secondary}>
            {justCreated ? "Show me my team!" : "Go back to my team"}
          </button>
        </header>

        <section className="mt-8 lg:mt-0">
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
              {back}
              <EditPerson
                key={editing?.id ?? "new"}
                teamId={team.id}
                person={editing}
                onAdded={() => setView({ kind: "list" })}
              />
            </>
          )}

          {view.kind === "info" && (
            <>
              {back}
              <EditTeamInfo id={team.id} name={team.name} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
