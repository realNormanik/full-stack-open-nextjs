import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getUserWithBlogs } from "lib/users";

async function UserDetails({ params }) {
  const { username } = await params;
  const user = await getUserWithBlogs(username);

  if (!user) {
    notFound();
  };

  const blogs = [...user.blogs].sort((a, b) => b.likes - a.likes);
  const totalLikes = blogs.reduce((sum, blog) => sum + blog.likes, 0);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-5 sm:col-span-2">
          <span
            aria-hidden="true"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-soft font-display text-3xl font-bold text-brand-ink"
          >
            {user.name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <h1 className="truncate">{user.name}</h1>
            <p className="truncate text-sm text-muted">@{user.username}</p>
          </div>
        </div>

        <div className="card-brand flex flex-col justify-between gap-2">
          <p className="text-sm opacity-80">Total likes</p>
          <p className="font-display text-5xl font-bold">{totalLikes}</p>
        </div>
      </div>

      <section>
        <div className="flex items-center gap-2">
          <h2>Blogs</h2>
          <span className="chip">{blogs.length}</span>
        </div>

        {blogs.length === 0 ? (
          <div className="card-soft mt-4 text-center">
            <p className="text-muted">This user has not added any blogs yet.</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-4">
            {blogs.map((blog) => (
              <li key={blog.id} className="card flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <Link
                    href={`/blogs/${blog.id}`}
                    className="font-display text-xl font-semibold hover:text-brand-ink"
                  >
                    {blog.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted">by {blog.author}</p>
                </div>
                <span className="chip">{blog.likes} likes</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default function UserPage({ params }) {
  return (
    <div>
      <Link
        href="/users"
        className="mb-4 inline-flex rounded-full px-3 py-1.5 text-sm font-medium text-muted transition items-center gap-1 hover:bg-soft hover:text-foreground"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 640 640"
          fill="currentColor"
          width="16"
          height="16"
        >
          <path d="M41.4 297.4C28.9 309.9 28.9 330.2 41.4 342.7L169.4 470.7C181.9 483.2 202.2 483.2 214.7 470.7C227.2 458.2 227.2 437.9 214.7 425.4L141.3 352L576 352C593.7 352 608 337.7 608 320C608 302.3 593.7 288 576 288L141.3 288L214.7 214.6C227.2 202.1 227.2 181.8 214.7 169.3C202.2 156.8 181.9 156.8 169.4 169.3L41.4 297.3z" />
        </svg>
        All users
      </Link>
      <Suspense fallback={<p className="text-muted">Loading...</p>}>
        <UserDetails params={params} />
      </Suspense>
    </div>
  );
};
