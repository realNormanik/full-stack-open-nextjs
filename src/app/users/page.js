import { Suspense } from "react";
import Link from "next/link";

import { getUsers } from "lib/users";

function Avatar({ name, className = "size-12 text-lg" }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-display font-bold text-brand-ink ${className}`}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
};

async function UsersList() {
  const users = await getUsers();

  if (users.length === 0) {
    return (
      <div className="card-soft mt-6 text-center">
        <p className="text-muted">No users yet.</p>
      </div>
    );
  };

  return (
    <ul className="mt-6 grid gap-4 sm:grid-cols-2">
      {users.map((user) => (
        <li key={user.id}>
          <Link
            href={`/users/${user.username}`}
            className="card flex items-center gap-4 transition hover:border-brand hover:shadow-md"
          >
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate font-display text-xl font-semibold">{user.name}</p>
              <p className="truncate text-sm text-muted">@{user.username}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default function UsersPage() {
  return (
    <div>
      <h1>Users</h1>
      <Suspense fallback={<p className="mt-6 text-muted">Loading...</p>}>
        <UsersList />
      </Suspense>
    </div>
  );
};
