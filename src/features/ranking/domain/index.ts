export type RankTier = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | "DIAMOND";
export const TIERS: RankTier[] = [
  "BRONZE",
  "SILVER",
  "GOLD",
  "PLATINUM",
  "DIAMOND",
];

/*
 * RankingService はLP増減に伴うランク昇降格を判定するクラスです。
 * @responsibility: 現在のLPとランク、およびLP変動値を受け取り、新しいランクとLPを算出する。LoLのラダーシステムを簡略化し、0-100の範囲で管理。
 */
export class RankingService {
  /*
   * @param currentTier 現在のランク
   * @param currentLp 現在のLP
   * @param lpChange LP増減量
   * @return 新しいランクとLPのオブジェクト
   */
  static calculateNewRank(
    currentTier: RankTier,
    currentLp: number,
    lpChange: number,
  ): { newTier: RankTier; newLp: number } {
    let newLp = currentLp + lpChange;
    let tierIndex = TIERS.indexOf(currentTier);

    /* 100LP以上で昇格処理 */
    while (newLp >= 100 && tierIndex < TIERS.length - 1) {
      newLp -= 100;
      tierIndex++;
    }

    /* 最上位ランクの場合は100LPでカンスト（あるいは超過を許容するかだが、今回は簡略化のためキャップはなしでDIAMONDは青天井とする） */
    if (tierIndex === TIERS.length - 1 && newLp >= 100) {
      // DIAMOND can have > 100 LP, just keep newLp as is, wait, let's just let it go up infinitely
    }

    /* 0LP未満で降格処理 */
    while (newLp < 0 && tierIndex > 0) {
      newLp += 100;
      tierIndex--;
    }

    /* 最下位ランク(BRONZE)で0LP未満になった場合は0で固定 */
    if (newLp < 0 && tierIndex === 0) {
      newLp = 0;
    }

    return { newTier: TIERS[tierIndex], newLp };
  }
}
