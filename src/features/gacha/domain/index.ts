export type TaskDifficulty = "LOW" | "MEDIUM" | "HIGH";

/*
 * GachaService はタスク完了時のランダム報酬（ガチャ）を計算するクラスです。
 * @responsibility: タスクの難易度に応じてランダムなLP報酬を決定し、一定確率でクリティカル（ボーナス）を発生させる。
 */
export class GachaService {
  /*
   * @param difficulty タスクの難易度
   * @param randomValue (オプショナル) テスト用の乱数ジェネレータ（0以上1未満）
   * @return LP増減量と理由
   */
  static drawReward(
    difficulty: TaskDifficulty,
    randomValue?: number,
  ): { lpChange: number; reason: string } {
    let min = 0;
    let max = 0;
    switch (difficulty) {
      case "LOW":
        min = 10;
        max = 20;
        break;
      case "MEDIUM":
        min = 20;
        max = 35;
        break;
      case "HIGH":
        min = 35;
        max = 50;
        break;
    }

    /* テスト用乱数が注入されている場合はそれを使用し、そうでない場合はMath.randomを使用 */
    const rand = randomValue ?? Math.random();

    /* 5%の確率でクリティカルボーナス（最大値の2倍） */
    const isCritical = rand >= 0.95;
    if (isCritical) {
      return { lpChange: max * 2, reason: "CRITICAL_BONUS" };
    }

    /* minからmaxまでのランダムな整数を算出。テスト時の振る舞いを安定させるためにMath.floorを使う */
    // scale to 0 ~ 0.94999 instead of 0 ~ 0.99999 if we use injected random
    const normalizedRand =
      randomValue !== undefined ? rand / 0.95 : Math.random();
    const lpChange = Math.floor(normalizedRand * (max - min + 1)) + min;

    return { lpChange: Math.min(lpChange, max), reason: "TASK_COMPLETION" }; // Math.min for safety in test
  }
}
