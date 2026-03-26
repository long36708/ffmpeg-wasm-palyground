import type { FFmpegParams } from '../types';

export function buildFFmpegCommand(params: FFmpegParams): string[] {
  const command = [...params.input];
  
  command.push('-c:v', params.videoCodec);
  command.push('-c:a', params.audioCodec);
  
  if (params.bitrate) {
    command.push('-b:v', params.bitrate);
  }
  
  if (params.resolution) {
    command.push('-s', params.resolution);
  }
  
  if (params.preset) {
    command.push('-preset', params.preset);
  }
  
  if (params.crf !== undefined) {
    command.push('-crf', params.crf.toString());
  }
  
  command.push(params.output);
  
  return command;
}
