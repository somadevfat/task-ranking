import { eq, desc } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "../../../core/db";
import { tasks, users, lpLogs, seasons } from "../../../core/db/schema";
import { TaskDifficulty } from "../../gacha/domain";
import { Task, User, TaskStatus } from "../domain";
import { CompleteTaskPorts } from "../usecases/complete-task";

/*
 * DrizzleTaskRepository はDrizzle ORMを用いたタスク関連の永続化実装です。
 * @responsibility: データベースへのアクセスを抽象化し、UseCaseからの要請に応じたデータの取得・更新を行う。
 */
export class DrizzleTaskRepository implements CompleteTaskPorts {
  constructor(private readonly db: ReturnType<typeof getDb>) {}

  async getTaskById(taskId: string): Promise<Task | null> {
    const record = await this.db
      .select()
      .from(tasks)
      .where(eq(tasks.id, taskId))
      .get();
    if (!record) return null;
    return {
      id: record.id,
      userId: record.userId,
      title: record.title,
      difficulty: record.difficulty as TaskDifficulty,
      status: record.status as TaskStatus,
    };
  }

  async getUserById(userId: string): Promise<User | null> {
    const record = await this.db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .get();
    if (!record) return null;
    return {
      id: record.id,
      currentLp: record.currentLp,
      rankTier: record.rankTier,
    };
  }

  async getCurrentSeasonId(): Promise<string> {
    const record = await this.db
      .select()
      .from(seasons)
      .orderBy(desc(seasons.startDate))
      .get();
    if (!record) {
      throw new Error("No active season found");
    }
    return record.id;
  }

  async saveTransaction(params: {
    task: Task;
    user: User;
    lpLog: {
      id: string;
      lpChange: number;
      reason: string;
      seasonId: string;
      taskId: string;
      userId: string;
    };
  }): Promise<void> {
    await this.db.batch([
      this.db
        .update(tasks)
        .set({ status: params.task.status, updatedAt: Date.now() })
        .where(eq(tasks.id, params.task.id)),
      this.db
        .update(users)
        .set({
          currentLp: params.user.currentLp,
          rankTier: params.user.rankTier,
          updatedAt: Date.now(),
        })
        .where(eq(users.id, params.user.id)),
      this.db.insert(lpLogs).values({
        id: params.lpLog.id,
        userId: params.lpLog.userId,
        taskId: params.lpLog.taskId,
        lpChange: params.lpLog.lpChange,
        reason: params.lpLog.reason,
        seasonId: params.lpLog.seasonId,
        createdAt: Date.now(),
      }),
    ]);
  }

  generateId(): string {
    return uuidv4();
  }
}
