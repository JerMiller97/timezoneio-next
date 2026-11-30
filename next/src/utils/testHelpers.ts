import type { User } from "@prisma/client";

/** Builds a complete `User` row for tests; override only what a test cares about. */
export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: "u1",
    name: "Test Person",
    tz: "UTC",
    location: null,
    avatar: null,
    avatarColor: null,
    workStart: 540,
    workEnd: 1020,
    lat: null,
    long: null,
    createdAt: new Date("2024-01-01T00:00:00Z"),
    updatedAt: new Date("2024-01-01T00:00:00Z"),
    ...overrides,
  };
}
