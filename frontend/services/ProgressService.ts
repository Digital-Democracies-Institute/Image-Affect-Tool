import axios from "axios";
import config from "@/config";
import { axiosConfig } from "@/utils/axios-config";

// Interface for progress response
export interface ProgressResponse {
  progress: number;
}

// Interface for the progress service
export interface ProgressServiceInterface {
  getProgress: (taskId: string, token: string) => Promise<ProgressResponse>;
}

// Real implementation using actual API
export class RealProgressService implements ProgressServiceInterface {
  async getProgress(taskId: string, token: string): Promise<ProgressResponse> {
    const response = await axios.get(
      `${config.apiBaseUrl}/instagram_scroll/api/progress/${taskId}/`,
      {
        ...axiosConfig,
        headers: {
          ...axiosConfig.headers,
          Authorization: `Token ${token}`,
        },
      },
    );
    return response.data;
  }
}

// Mock implementation for testing
export class MockProgressService implements ProgressServiceInterface {
  private progressMap: Map<string, number> = new Map();
  private taskStartTimes: Map<string, number> = new Map();
  private taskDurations: Map<string, number> = new Map();
  private completedTasks: Set<string> = new Set();

  // Initialize a task with a specific duration (in milliseconds)
  initializeTask(taskId: string, durationMs: number = 30000): void {
    this.taskStartTimes.set(taskId, Date.now());
    this.taskDurations.set(taskId, durationMs);
    this.progressMap.set(taskId, 0);
    this.completedTasks.delete(taskId); // Reset completion state
  }

  // Simulate an error for a specific task
  simulateError(taskId: string): void {
    this.progressMap.set(taskId, -1);
    this.completedTasks.delete(taskId); // Reset completion state
  }

  // Get the current progress for a task
  async getProgress(taskId: string, token: string): Promise<ProgressResponse> {
    // If task hasn't been initialized, initialize it with default duration
    if (!this.taskStartTimes.has(taskId)) {
      this.initializeTask(taskId);
    }

    // If progress is -1, it's an error state
    if (this.progressMap.get(taskId) === -1) {
      return { progress: -1 };
    }

    // If task is already marked as complete, return 100% progress
    if (this.completedTasks.has(taskId)) {
      return { progress: 100 };
    }

    const startTime = this.taskStartTimes.get(taskId) || Date.now();
    const duration = this.taskDurations.get(taskId) || 30000;
    const elapsed = Date.now() - startTime;

    // Calculate progress as a percentage
    let progress = Math.min(100, Math.floor((elapsed / duration) * 100));

    // Update the progress map
    this.progressMap.set(taskId, progress);

    // If progress reaches 100%, mark the task as complete
    if (progress === 100) {
      this.completedTasks.add(taskId);
    }

    return { progress };
  }
}

// Factory to create the appropriate service based on environment
export const createProgressService = (): ProgressServiceInterface => {
  // Use mock service in development or when explicitly enabled
  const useMockService =
    process.env.USE_MOCK_PROGRESS === "true" ||
    process.env.NODE_ENV === "development";

  return useMockService ? new MockProgressService() : new RealProgressService();
};

// Export a singleton instance
export const progressService = createProgressService();
