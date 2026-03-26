import { describe, it, expect } from 'vitest';
import {
  formatFileSize,
  formatDuration,
  formatBitrate,
  formatResolution
} from './format-helper';

describe('Format Helper', () => {
  it('should format file size in bytes', () => {
    expect(formatFileSize(1024)).toBe('1.00 KB');
    expect(formatFileSize(1048576)).toBe('1.00 MB');
    expect(formatFileSize(1073741824)).toBe('1.00 GB');
  });

  it('should format duration in seconds', () => {
    expect(formatDuration(90)).toBe('01:30');
    expect(formatDuration(3661)).toBe('01:01:01');
    expect(formatDuration(60)).toBe('01:00');
  });

  it('should format bitrate', () => {
    expect(formatBitrate(1000)).toBe('1000 kbps');
    expect(formatBitrate(1500.5)).toBe('1501 kbps');
  });

  it('should format resolution', () => {
    expect(formatResolution(1920, 1080)).toBe('1920x1080 (1080p)');
    expect(formatResolution(3840, 2160)).toBe('3840x2160 (4K)');
  });
});
