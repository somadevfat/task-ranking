import { TaskDifficulty } from "../../gacha/domain";
import { RankTier } from "../../ranking/domain";

export type TaskStatus = "TODO" | "DONE";

export interface Task {
  id: string;
  userId: string;
  title: string;
  difficulty: TaskDifficulty;
  status: TaskStatus;
}

export interface User {
  id: string;
  currentLp: number;
  rankTier: RankTier | string; // データベースから取得した初期値が不定の可能性があるためstringも許容
}

export interface LpLog {
  id: string;
  userId: string;
  taskId: string | null;
  lpChange: number;
  reason: string;
  seasonId: string;
}
