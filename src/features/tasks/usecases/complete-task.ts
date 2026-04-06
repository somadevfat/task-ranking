import { NotFoundError, ValidationError } from "../../../core/errors";
import { GachaService } from "../../gacha/domain";
import { RankingService, RankTier } from "../../ranking/domain";
import { Task, User } from "../domain";

export interface CompleteTaskPorts {
  getTaskById(taskId: string): Promise<Task | null>;
  getUserById(userId: string): Promise<User | null>;
  getCurrentSeasonId(): Promise<string>;
  saveTransaction(params: {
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
  }): Promise<void>;
  generateId(): string;
}

/*
 * CompleteTaskUseCase はタスク完了時のユースケースです。
 * @responsibility: タスク完了とそれに伴うガチャの実行、ユーザーのLPとランクの更新、およびそれらの永続化をオーケストレーションする。
 */
export class CompleteTaskUseCase {
  constructor(private readonly ports: CompleteTaskPorts) {}

  /*
   * @param userId 実行ユーザーID
   * @param taskId 対象タスクID
   * @param randomValue ガチャ結果を固定するためのテスト用乱数
   * @return 完了結果の情報
   */
  async execute(userId: string, taskId: string, randomValue?: number) {
    const task = await this.ports.getTaskById(taskId);
    if (!task) throw new NotFoundError("Task not found");
    if (task.userId !== userId)
      throw new ValidationError("Task belongs to another user");
    if (task.status === "DONE")
      throw new ValidationError("Task is already completed");

    const user = await this.ports.getUserById(userId);
    if (!user) throw new NotFoundError("User not found");

    const seasonId = await this.ports.getCurrentSeasonId();

    /* ガチャで報酬LPを計算 */
    const gachaResult = GachaService.drawReward(task.difficulty, randomValue);

    /* 現在のLPとランクから新しいLPとランクを算出 */
    const rankingResult = RankingService.calculateNewRank(
      user.rankTier as RankTier,
      user.currentLp,
      gachaResult.lpChange,
    );

    /* 状態の更新 */
    task.status = "DONE";
    user.currentLp = rankingResult.newLp;
    user.rankTier = rankingResult.newTier;

    const lpLog = {
      id: this.ports.generateId(),
      userId: user.id,
      taskId: task.id,
      lpChange: gachaResult.lpChange,
      reason: gachaResult.reason,
      seasonId,
    };

    /* トランザクションで永続化 */
    await this.ports.saveTransaction({ task, user, lpLog });

    return {
      lpEarned: gachaResult.lpChange,
      newLp: user.currentLp,
      newTier: user.rankTier,
      reason: gachaResult.reason,
    };
  }
}
