import { describe, it, expect, beforeEach } from 'vitest';
import { PerformanceMonitor } from './PerformanceMonitor';

describe('PerformanceMonitor', () => {
  let monitor: PerformanceMonitor;

  beforeEach(() => {
    monitor = new PerformanceMonitor();
  });

  it('should start monitoring', () => {
    monitor.start();
    expect(monitor.isRunning()).toBe(true);
  });

  it('should end stage and record duration', () => {
    monitor.start();
    monitor.startStage('loading');
    // Simulate some time passing by not actually waiting
    const duration = monitor.endStage('loading');
    
    const metrics = monitor.getMetrics();
    expect(metrics.stages.loading).toBeGreaterThan(0);
    expect(duration).toBeGreaterThan(0);
  });

  it('should record memory usage', () => {
    monitor.recordMemory(100);
    monitor.recordMemory(200);
    monitor.recordMemory(150);
    
    const metrics = monitor.getMetrics();
    expect(metrics.memoryUsage.peak).toBe(200);
    expect(metrics.memoryUsage.average).toBe(150);
  });

  it('should record CPU usage', () => {
    monitor.recordCPU(50);
    monitor.recordCPU(80);
    monitor.recordCPU(60);
    
    const metrics = monitor.getMetrics();
    expect(metrics.cpuUsage.peak).toBe(80);
    expect(metrics.cpuUsage.average).toBeCloseTo(63.33, 2);
  });

  it('should calculate total duration', () => {
    monitor.start();
    monitor.startStage('loading');
    monitor.endStage('loading');
    
    monitor.startStage('decoding');
    monitor.endStage('decoding');
    
    monitor.startStage('encoding');
    monitor.endStage('encoding');
    
    monitor.startStage('output');
    monitor.endStage('output');
    
    const metrics = monitor.getMetrics();
    expect(metrics.totalDuration).toBeGreaterThan(0);
  });
});
