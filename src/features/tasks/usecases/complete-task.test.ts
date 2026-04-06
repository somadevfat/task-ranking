import { expect, test, describe, mock } from "bun:test";
import { ValidationError } from "../../../core/errors";
import { Task, User } from "../domain";
import { CompleteTaskUseCase, CompleteTaskPorts } from "./complete-task";

describe("CompleteTaskUseCase", () => {
  const mockPorts = (): CompleteTaskPorts => ({
    getTaskById: mock(),
    getUserById: mock(),
    getCurrentSeasonId: mock().mockResolvedValue("season-1"),
    saveTransaction: mock().mockResolvedValue(undefined),
    generateId: () => "log-1",
  });

  test("正常系: タスク完了とランク更新が正しく行われる", async () => {
    const ports = mockPorts();
    const task: Task = {
      id: "task-1",
      userId: "user-1",
      title: "Test Task",
      difficulty: "LOW",
      status: "TODO",
    };
    const user: User = { id: "user-1", currentLp: 90, rankTier: "BRONZE" };

    ports.getTaskById = mock().mockResolvedValue(task);
    ports.getUserById = mock().mockResolvedValue(user);

    const useCase = new CompleteTaskUseCase(ports);
    // randomValue=0 -> LOW難易度で+10 LP。元のLPが90なので100になり、SILVER 0 LPに昇格するはず。
    const result = await useCase.execute("user-1", "task-1", 0);

    expect(result.lpEarned).toBe(10);
    expect(result.newTier).toBe("SILVER");
    expect(result.newLp).toBe(0);

    expect(ports.saveTransaction).toHaveBeenCalledWith({
      task: { ...task, status: "DONE" },
      user: { ...user, currentLp: 0, rankTier: "SILVER" },
      lpLog: {
        id: "log-1",
        userId: "user-1",
        taskId: "task-1",
        lpChange: 10,
        reason: "TASK_COMPLETION",
        seasonId: "season-1",
      },
    });
  });

  test("異常系: 他人のタスクを完了しようとした場合", async () => {
    const ports = mockPorts();
    const task: Task = {
      id: "task-1",
      userId: "user-2",
      title: "Test Task",
      difficulty: "LOW",
      status: "TODO",
    };
    ports.getTaskById = mock().mockResolvedValue(task);

    const useCase = new CompleteTaskUseCase(ports);
    await expect(useCase.execute("user-1", "task-1")).rejects.toThrow(
      ValidationError,
    );
  });

  test("異常系: 既に完了したタスクの場合", async () => {
    const ports = mockPorts();
    const task: Task = {
      id: "task-1",
      userId: "user-1",
      title: "Test Task",
      difficulty: "LOW",
      status: "DONE",
    };
    ports.getTaskById = mock().mockResolvedValue(task);

    const useCase = new CompleteTaskUseCase(ports);
    await expect(useCase.execute("user-1", "task-1")).rejects.toThrow(
      ValidationError,
    );
  });
});
