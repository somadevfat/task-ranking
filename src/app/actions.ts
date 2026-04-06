"use server";

import { getRequestContext } from "@cloudflare/next-on-pages";
import { revalidatePath } from "next/cache";
import { getDb } from "@/core/db";
import { DrizzleTaskRepository } from "@/features/tasks/infrastructure";
import { CompleteTaskUseCase } from "@/features/tasks/usecases/complete-task";

/*
 * completeTaskAction はフロントエンドから呼び出されるServer Actionです。
 * @responsibility: 実行コンテキストからDBを取得し、ユースケースを実行してフロントエンドへ結果を返す。
 */
export async function completeTaskAction(taskId: string) {
  const db = getDb(getRequestContext().env.DB);
  const repo = new DrizzleTaskRepository(db);
  const useCase = new CompleteTaskUseCase(repo);

  try {
    const result = await useCase.execute("user-1", taskId);
    revalidatePath("/");
    return { success: true, result };
  } catch (e: unknown) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Unknown error",
    };
  }
}
