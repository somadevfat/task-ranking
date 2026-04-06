import { getRequestContext } from "@cloudflare/next-on-pages";
import { eq } from "drizzle-orm";
import { getDb } from "@/core/db";
import { tasks, users } from "@/core/db/schema";
import { completeTaskAction } from "./actions";

export const runtime = "edge";

export default async function Home() {
  const db = getDb(getRequestContext().env.DB);
  const allTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.userId, "user-1"));
  const user = await db
    .select()
    .from(users)
    .where(eq(users.id, "user-1"))
    .get();

  if (!user)
    return <div className="p-8">User not found. Please run seed script.</div>;

  return (
    <main className="p-8 max-w-2xl mx-auto font-sans text-gray-800">
      <header className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm border border-blue-100">
        <h1 className="text-3xl font-extrabold mb-4 text-indigo-900">
          Player Stats
        </h1>
        <div className="flex space-x-8">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex-1">
            <p className="text-sm text-gray-500 font-semibold mb-1">
              Current Rank
            </p>
            <p className="text-2xl font-black text-indigo-600">
              {user.rankTier}
            </p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 flex-1">
            <p className="text-sm text-gray-500 font-semibold mb-1">
              League Points
            </p>
            <p className="text-2xl font-black text-indigo-600">
              {user.currentLp}{" "}
              <span className="text-lg text-gray-400">/ 100</span>
            </p>
          </div>
        </div>
      </header>

      <section>
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Tasks</h2>
        <ul className="space-y-4">
          {allTasks.map((task) => (
            <li
              key={task.id}
              className="p-5 border border-gray-200 rounded-xl shadow-sm flex justify-between items-center bg-white hover:shadow-md transition"
            >
              <div>
                <p className="font-semibold text-lg text-gray-800 mb-1">
                  {task.title}
                </p>
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                    task.difficulty === "HIGH"
                      ? "bg-red-100 text-red-700"
                      : task.difficulty === "MEDIUM"
                        ? "bg-yellow-100 text-yellow-700"
                        : "bg-green-100 text-green-700"
                  }`}
                >
                  {task.difficulty}
                </span>
              </div>
              {task.status === "TODO" ? (
                <form
                  action={async () => {
                    "use server";
                    await completeTaskAction(task.id);
                  }}
                >
                  <button className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 active:scale-95 transition">
                    Complete
                  </button>
                </form>
              ) : (
                <span className="px-6 py-2.5 bg-gray-100 text-gray-400 font-bold rounded-lg">
                  DONE
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
