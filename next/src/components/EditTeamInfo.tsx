import { useState } from "react";
import { useRouter } from "next/router";

import { trpc } from "src/utils/trpc";

type Props = { id: string; name: string };

/** Port of legacy `EditTeamInfo`: rename the team, or delete it. */
export default function EditTeamInfo({ id, name: initialName }: Props) {
  const router = useRouter();
  const utils = trpc.useContext();
  const [name, setName] = useState(initialName);

  const rename = trpc.team.rename.useMutation({
    onSuccess: () => utils.team.getBySlug.invalidate(),
  });
  const remove = trpc.team.delete.useMutation({
    onSuccess: () => router.push("/"),
  });
  const error = rename.error ?? remove.error;

  return (
    <div className="mx-auto max-w-md space-y-4">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          rename.mutate({ id, name });
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm text-slate-600">Team name</span>
          <input
            className="w-full rounded-md border border-slate-300 px-3 py-2"
            value={name}
            placeholder="Team name"
            onChange={(e) => {
              setName(e.target.value);
              if (rename.isSuccess) rename.reset();
            }}
          />
        </label>
        <button
          type="submit"
          disabled={!name.trim() || rename.isLoading}
          className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
        >
          {rename.isLoading ? "Saving…" : rename.isSuccess ? "Saved" : "Save"}
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-red-700">
          {error.message}
        </p>
      )}

      <hr />
      <button
        type="button"
        disabled={remove.isLoading}
        onClick={() => {
          if (window.confirm(`Are you sure you want to delete ${initialName}?`)) {
            remove.mutate({ id });
          }
        }}
        className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
      >
        Delete {initialName}
      </button>
    </div>
  );
}
