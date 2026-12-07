
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

// Same env file selection as in drizzle.config.js
const envFile = process.env.CI || process.env.NODE_ENV === "test" ? ".env.test" : ".env.local";

config({ path: envFile, quiet: true });

const TEST_USER = {
  username: "testuser",
  name: "Test User",
  password: "secret",
};

const BLOGS = [
  {
    title: "React Tutorial",
    url: "https://react.dev/",
    author: "Test user",
  },
  {
    title: "Node.js Guide",
    url: "https://nodejs.org/",
    author: "Test user",
  },
];

const MAX_LIKES = 15;

// Random whole number of likes from 1 to MAX_LIKES
const randomLikes = () => Math.floor(Math.random() * MAX_LIKES) + 1;

async function seed() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Seeding is not allowed when NODE_ENV is production");
  };

  if (!process.env.DATABASE_URL) {
    throw new Error(`DATABASE_URL is not set (looked for it in the environment and in ${envFile})`);
  };

  const sql = neon(process.env.DATABASE_URL);

  // 1. Test user (created, or updated if it already exists)
  const passwordHash = await bcrypt.hash(TEST_USER.password, 10);

  const [user] = await sql`
    INSERT INTO users (username, name, password_hash)
    VALUES (${TEST_USER.username}, ${TEST_USER.name}, ${passwordHash})
    ON CONFLICT (username)
    DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash
    RETURNING id
  `;

  console.log(`User "${TEST_USER.username}" ready (id ${user.id})`);

  // 2. Blogs added by the test user + 3. their reading list entries
  for (const blog of BLOGS) {
    const [existing] = await sql`
      SELECT id FROM blogs
      WHERE user_id = ${user.id} AND title = ${blog.title} AND url = ${blog.url}
    `;

    let blogId = existing?.id;

    if (blogId === undefined) {
      const likes = randomLikes();

      const [created] = await sql`
        INSERT INTO blogs (title, author, url, likes, user_id)
        VALUES (${blog.title}, ${blog.author}, ${blog.url}, ${likes}, ${user.id})
        RETURNING id
      `;

      blogId = created.id;

      console.log(`Blog "${blog.title}" created (id ${blogId}, ${likes} likes)`);
    } else {
      console.log(`Blog "${blog.title}" already exists (id ${blogId})`);
    };

    await sql`
      INSERT INTO reading_list (user_id, blog_id)
      VALUES (${user.id}, ${blogId})
      ON CONFLICT (user_id, blog_id) DO NOTHING
    `;

    console.log(`  added to the reading list of "${TEST_USER.username}"`);
  };

  console.log("Seeding finished");
};

seed().catch((error) => {
  console.error("Seeding failed:", error.message);
  process.exit(1);
});