import { useState } from "react";
import type { User } from "@prisma/client";

import { trpc } from "src/utils/trpc";
import { personSchema, timezoneNames } from "src/utils/person";
import { randomAvatarColor } from "src/utils/avatar";
import { parseTimeInput, toTimeInput } from "src/utils/workHours";
import Avatar from "src/components/Avatar";
import AvatarColorPicker from "src/components/AvatarColorPicker";

type Props = {
  teamId: string;
  /** The person to edit, or null to add a new team member. */
  person: User | null;
  /** Called after a new person was added. */
  onAdded: () => void;
};

const TIMEZONES = timezoneNames();
const input = "w-full rounded-md border border-slate-300 px-3 py-2";

function browserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

/** Port of legacy `editPerson`: name, location, timezone, plus work hours and avatar color. */
export default function EditPerson({ teamId, person, onAdded }: Props) {
  const utils = trpc.useContext();
  const [name, setName] = useState(person?.name ?? "");
  const [location, setLocation] = useState(person?.location ?? "");
  const [tz, setTz] = useState(person?.tz ?? browserTimezone());
  // New people start with a random color; existing people keep theirs (possibly none).
  const [color, setColor] = useState<string | null>(
    person ? person.avatarColor : randomAvatarColor()
  );
  const [start, setStart] = useState(toTimeInput(person?.workStart ?? 540));
  const [end, setEnd] = useState(toTimeInput(person?.workEnd ?? 1020));
  const [error, setError] = useState("");

  const add = trpc.team.addMember.useMutation({
    onSuccess: async () => {
      await utils.team.getBySlug.invalidate();
      onAdded();
    },
  });
  const update = trpc.user.update.useMutation({
    onSuccess: () =>
      Promise.all([utils.team.getBySlug.invalidate(), utils.user.getById.invalidate()]),
  });
  const mutation = person ? update : add;

  // Editing after a successful save puts the button back to "Save".
  const touch = () => {
    setError("");
    if (update.isSuccess) update.reset();
  };

  const submit = () => {
    const workStart = parseTimeInput(start);
    const workEnd = parseTimeInput(end);
    if (workStart === null || workEnd === null) {
      return setError("Please enter valid working hours");
    }
    const parsed = personSchema.safeParse({
      name,
      location,
      tz,
      avatarColor: color ?? undefined,
      workStart,
      workEnd,
    });
    if (!parsed.success) {
      return setError(parsed.error.issues[0]?.message ?? "Invalid details");
    }
    setError("");
    if (person) update.mutate({ id: person.id, person: parsed.data });
    else add.mutate({ teamId, person: parsed.data });
  };

  const buttonText = person
    ? update.isLoading ? "Saving…" : update.isSuccess ? "Saved" : "Save"
    : add.isLoading ? "Adding…" : "Add to team";

  return (
    <form
      className="mx-auto max-w-md space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex justify-center">
        <Avatar name={name} color={color} src={person?.avatar} size={96} />
      </div>

      <div>
        <p className="mb-1 text-sm text-slate-600">Avatar color</p>
        <AvatarColorPicker
          value={color}
          onChange={(c) => {
            touch();
            setColor(c);
          }}
        />
      </div>

      <label className="block">
        <span className="mb-1 block text-sm text-slate-600">Name</span>
        <input
          className={input}
          value={name}
          placeholder="Name"
          onChange={(e) => {
            touch();
            setName(e.target.value);
          }}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm text-slate-600">Location</span>
        <input
          className={input}
          value={location}
          placeholder="e.g. Lisbon, Portugal"
          onChange={(e) => {
            touch();
            setLocation(e.target.value);
          }}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm text-slate-600">Timezone</span>
        <input
          className={input}
          list="timezone-options"
          value={tz}
          placeholder="e.g. Europe/Lisbon"
          onChange={(e) => {
            touch();
            setTz(e.target.value);
          }}
        />
        <datalist id="timezone-options">
          {TIMEZONES.map((z) => (
            <option key={z} value={z} />
          ))}
        </datalist>
      </label>

      <div className="flex gap-4">
        <label className="block flex-1">
          <span className="mb-1 block text-sm text-slate-600">Work starts</span>
          <input
            type="time"
            className={input}
            value={start}
            onChange={(e) => {
              touch();
              setStart(e.target.value);
            }}
          />
        </label>
        <label className="block flex-1">
          <span className="mb-1 block text-sm text-slate-600">Work ends</span>
          <input
            type="time"
            className={input}
            value={end}
            onChange={(e) => {
              touch();
              setEnd(e.target.value);
            }}
          />
        </label>
      </div>

      {(error || mutation.error) && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-red-700">
          {error || mutation.error?.message}
        </p>
      )}

      <div className="text-center">
        <button
          type="submit"
          disabled={mutation.isLoading}
          className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
        >
          {buttonText}
        </button>
      </div>
    </form>
  );
}
