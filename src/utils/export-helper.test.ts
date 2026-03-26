import { describe, it, expect } from 'vitest';
import {
  exportToCSV,
  exportToJSON
} from './export-helper';
import type { TestResult } from '../types';

describe('Export Helper', () => {
  it('should export results to CSV format', () => {
    const results: TestResult[] = [
      {
        id: 'test-1',
        timestamp: 1640000000000,
        inputVideo: {
          duration: 60,
          width: 1920,
          height: 1080,
          codec: 'h264',
          bitrate: 5000,
          size: 50000000,
          fps: 30
        },
        outputVideo: {
          duration: 60,
          width: 1920,
          height: 1080,
          codec: 'h264',
          bitrate: 2500,
          size: 25000000,
          fps: 30
        },
        preset: {
          id: 'preset-1',
          name: 'Test Preset',
          category: 'codec',
          params: {
            input: [],
            videoCodec: 'libx264',
            audioCodec: 'aac',
            output: 'output.mp4'
          }
        },
        metrics: {
          totalDuration: 5000,
          stages: { loading: 1000, decoding: 1500, encoding: 2000, output: 500 },
          memoryUsage: {
            initial: 100,
            peak: 500,
            average: 300,
            timeline: []
          },
          cpuUsage: {
            average: 80,
            peak: 100,
            timeline: []
          },
          transcode: {
            fps: 30,
            processedFrames: 1800,
            totalFrames: 1800
          }
        },
        quality: {
          psnr: 45.5,
          ssim: 0.95,
          bitrateDiff: 50,
          resolutionMatch: true
        }
      }
    ];

    const csv = exportToCSV(results);
    expect(csv).toContain('ID,Timestamp');
    expect(csv).toContain('test-1');
  });

  it('should export results to JSON format', () => {
    const results: TestResult[] = [
      {
        id: 'test-1',
        timestamp: 1640000000000,
        inputVideo: {
          duration: 60,
          width: 1920,
          height: 1080,
          codec: 'h264',
          bitrate: 5000,
          size: 50000000,
          fps: 30
        },
        outputVideo: {
          duration: 60,
          width: 1920,
          height: 1080,
          codec: 'h264',
          bitrate: 2500,
          size: 25000000,
          fps: 30
        },
        preset: {
          id: 'preset-1',
          name: 'Test Preset',
          category: 'codec',
          params: {
            input: [],
            videoCodec: 'libx264',
            audioCodec: 'aac',
            output: 'output.mp4'
          }
        },
        metrics: {
          totalDuration: 5000,
          stages: { loading: 1000, decoding: 1500, encoding: 2000, output: 500 },
          memoryUsage: {
            initial: 100,
            peak: 500,
            average: 300,
            timeline: []
          },
          cpuUsage: {
            average: 80,
            peak: 100,
            timeline: []
          },
          transcode: {
            fps: 30,
            processedFrames: 1800,
            totalFrames: 1800
          }
        },
        quality: {
          psnr: 45.5,
          ssim: 0.95,
          bitrateDiff: 50,
          resolutionMatch: true
        }
      }
    ];

    const json = exportToJSON(results);
    const parsed = JSON.parse(json);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed[0].id).toBe('test-1');
  });
});
