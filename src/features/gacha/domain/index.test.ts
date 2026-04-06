import { expect, test, describe } from "bun:test";
import { GachaService } from "./index";

describe("GachaService", () => {
  test("LOW 難易度の通常報酬", () => {
    // rand: 0 => 10
    const res = GachaService.drawReward("LOW", 0.0);
    expect(res.lpChange).toBe(10);
    expect(res.reason).toBe("TASK_COMPLETION");
  });

  test("HIGH 難易度の通常報酬 (最大値付近)", () => {
    // rand: 0.94 => 最大値の50
    const res = GachaService.drawReward("HIGH", 0.94);
    expect(res.lpChange).toBe(50);
  });

  test("クリティカル報酬", () => {
    // rand: 0.96 (>= 0.95) => クリティカル発生
    const res = GachaService.drawReward("MEDIUM", 0.96);
    expect(res.lpChange).toBe(70); // 35 * 2
    expect(res.reason).toBe("CRITICAL_BONUS");
  });
});
