import { expect, test, describe } from "bun:test";
import { RankingService } from "./index";

describe("RankingService", () => {
  test("通常LP獲得", () => {
    const res = RankingService.calculateNewRank("BRONZE", 50, 20);
    expect(res.newTier).toBe("BRONZE");
    expect(res.newLp).toBe(70);
  });

  test("昇格 (BRONZE -> SILVER)", () => {
    const res = RankingService.calculateNewRank("BRONZE", 90, 20);
    expect(res.newTier).toBe("SILVER");
    expect(res.newLp).toBe(10); // 110 - 100
  });

  test("複数段階の昇格", () => {
    const res = RankingService.calculateNewRank("BRONZE", 50, 160);
    expect(res.newTier).toBe("GOLD");
    expect(res.newLp).toBe(10);
  });

  test("降格 (SILVER -> BRONZE)", () => {
    const res = RankingService.calculateNewRank("SILVER", 10, -20);
    expect(res.newTier).toBe("BRONZE");
    expect(res.newLp).toBe(90); // 110 - 20
  });

  test("最下層でのLP0未満防止", () => {
    const res = RankingService.calculateNewRank("BRONZE", 10, -50);
    expect(res.newTier).toBe("BRONZE");
    expect(res.newLp).toBe(0);
  });

  test("最上位の青天井", () => {
    const res = RankingService.calculateNewRank("DIAMOND", 90, 50);
    expect(res.newTier).toBe("DIAMOND");
    expect(res.newLp).toBe(140);
  });
});
