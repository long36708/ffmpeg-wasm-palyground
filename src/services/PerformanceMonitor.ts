import type { PerformanceMetrics } from '../types';

type Stage = 'loading' | 'decoding' | 'encoding' | 'output';

export class PerformanceMonitor {
  private stageStartTimes: Map<Stage, number> = new Map();
  private stageDurations: Partial<Record<Stage, number>> = {};
  private memoryHistory: Array<{ time: number; value: number }> = [];
  private cpuHistory: Array<{ time: number; value: number }> = [];
  private startTime: number = 0;
  private isMonitoring: boolean = false;

  start(): void {
    this.startTime = performance.now();
    this.isMonitoring = true;
  }

  startStage(stage: Stage): void {
    this.stageStartTimes.set(stage, performance.now());
  }

  endStage(stage: Stage): number {
    const startTime = this.stageStartTimes.get(stage);
    if (!startTime) {
      throw new Error(`Stage ${stage} not started`);
    }
    
    const duration = performance.now() - startTime;
    this.stageDurations[stage] = duration;
    this.stageStartTimes.delete(stage);
    
    return duration;
  }

  recordMemory(mb: number): void {
    this.memoryHistory.push({
      time: performance.now(),
      value: mb
    });
  }

  recordCPU(percent: number): void {
    this.cpuHistory.push({
      time: performance.now(),
      value: percent
    });
  }

  getMetrics(): PerformanceMetrics {
    const endTime = performance.now();
    const totalDuration = endTime - this.startTime;

    const memoryValues = this.memoryHistory.map(h => h.value);
    const cpuValues = this.cpuHistory.map(h => h.value);

    return {
      totalDuration,
      stages: {
        loading: this.stageDurations.loading || 0,
        decoding: this.stageDurations.decoding || 0,
        encoding: this.stageDurations.encoding || 0,
        output: this.stageDurations.output || 0
      },
      memoryUsage: {
        initial: memoryValues[0] || 0,
        peak: Math.max(...memoryValues, 0),
        average: memoryValues.length > 0 
          ? memoryValues.reduce((a, b) => a + b, 0) / memoryValues.length 
          : 0,
        timeline: [...this.memoryHistory]
      },
      cpuUsage: {
        average: cpuValues.length > 0 
          ? cpuValues.reduce((a, b) => a + b, 0) / cpuValues.length 
          : 0,
        peak: Math.max(...cpuValues, 0),
        timeline: [...this.cpuHistory]
      },
      transcode: {
        fps: 0,
        processedFrames: 0,
        totalFrames: 0
      }
    };
  }

  setTranscodeMetrics(fps: number, processedFrames: number, totalFrames: number): void {
    const metrics = this.getMetrics();
    metrics.transcode = {
      fps,
      processedFrames,
      totalFrames
    };
  }

  isRunning(): boolean {
    return this.isMonitoring;
  }

  stop(): void {
    this.isMonitoring = false;
  }

  reset(): void {
    this.stageStartTimes.clear();
    this.stageDurations = {};
    this.memoryHistory = [];
    this.cpuHistory = [];
    this.startTime = 0;
    this.isMonitoring = false;
  }
}
