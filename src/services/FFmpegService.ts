import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';
import type { FFmpegParams, PerformanceMetrics } from '../types';

export class FFmpegService {
  private ffmpeg: FFmpeg | null = null;
  private loaded: boolean = false;

  async load(): Promise<void> {
    if (this.loaded) return;

    this.ffmpeg = new FFmpeg();
    
    this.ffmpeg.on('log', ({ message }) => {
      console.log('[FFmpeg]', message);
    });

    this.ffmpeg.on('progress', ({ progress, time }) => {
      console.log('[FFmpeg Progress]', `${Math.round(progress * 100)}%`, time);
    });

    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/esm';
    
    await this.ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });

    this.loaded = true;
  }

  async transcode(params: FFmpegParams): Promise<void> {
    if (!this.ffmpeg) {
      throw new Error('FFmpeg not loaded');
    }

    const command = this.buildCommand(params);
    await this.ffmpeg.exec(command);
  }

  async transcodeWithProgress(
    params: FFmpegParams,
    onProgress: (progress: number, time: number) => void
  ): Promise<void> {
    if (!this.ffmpeg) {
      throw new Error('FFmpeg not loaded');
    }

    const progressHandler = ({ progress, time }: { progress: number; time: number }) => {
      onProgress(progress, time);
    };

    this.ffmpeg.on('progress', progressHandler);

    try {
      const command = this.buildCommand(params);
      await this.ffmpeg.exec(command);
    } finally {
      this.ffmpeg.off('progress', progressHandler);
    }
  }

  async writeFile(filename: string, data: Uint8Array): Promise<void> {
    if (!this.ffmpeg) {
      throw new Error('FFmpeg not loaded');
    }
    await this.ffmpeg.writeFile(filename, data);
  }

  async readFile(filename: string): Promise<Uint8Array> {
    if (!this.ffmpeg) {
      throw new Error('FFmpeg not loaded');
    }
    return await this.ffmpeg.readFile(filename);
  }

  async deleteFile(filename: string): Promise<void> {
    if (!this.ffmpeg) {
      throw new Error('FFmpeg not loaded');
    }
    await this.ffmpeg.deleteFile(filename);
  }

  private buildCommand(params: FFmpegParams): string[] {
    const command: string[] = [];
    
    command.push(...params.input);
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

  isLoaded(): boolean {
    return this.loaded;
  }

  terminate(): void {
    if (this.ffmpeg) {
      this.ffmpeg.terminate();
      this.ffmpeg = null;
      this.loaded = false;
    }
  }
}
