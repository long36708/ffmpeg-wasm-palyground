import { describe, it, expect } from 'vitest';
import { buildFFmpegCommand } from './ffmpeg-builder';
import type { FFmpegParams } from '../types';

describe('FFmpeg Command Builder', () => {
  it('should build basic transcoding command', () => {
    const params: FFmpegParams = {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      output: 'output.mp4'
    };
    
    const command = buildFFmpegCommand(params);
    expect(command).toEqual([
      '-i', 'input.mp4',
      '-c:v', 'libx264',
      '-c:a', 'aac',
      'output.mp4'
    ]);
  });

  it('should include bitrate when specified', () => {
    const params: FFmpegParams = {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      bitrate: '2M',
      output: 'output.mp4'
    };
    
    const command = buildFFmpegCommand(params);
    expect(command).toContain('-b:v');
    expect(command).toContain('2M');
  });

  it('should include resolution when specified', () => {
    const params: FFmpegParams = {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      resolution: '1920x1080',
      output: 'output.mp4'
    };
    
    const command = buildFFmpegCommand(params);
    expect(command).toContain('-s');
    expect(command).toContain('1920x1080');
  });

  it('should include preset when specified', () => {
    const params: FFmpegParams = {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      preset: 'medium',
      output: 'output.mp4'
    };
    
    const command = buildFFmpegCommand(params);
    expect(command).toContain('-preset');
    expect(command).toContain('medium');
  });

  it('should include crf when specified', () => {
    const params: FFmpegParams = {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      crf: 23,
      output: 'output.mp4'
    };
    
    const command = buildFFmpegCommand(params);
    expect(command).toContain('-crf');
    expect(command).toContain('23');
  });
});
