// 视频元数据
export interface VideoMetadata {
  duration: number;        // 秒
  width: number;
  height: number;
  codec: string;
  bitrate: number;         // kbps
  size: number;           // bytes
  fps: number;
}

// 性能指标
export interface PerformanceMetrics {
  totalDuration: number;
  stages: {
    loading: number;
    decoding: number;
    encoding: number;
    output: number;
  };
  memoryUsage: {
    initial: number;
    peak: number;
    average: number;
    timeline: Array<{ time: number; value: number }>;
  };
  cpuUsage: {
    average: number;
    peak: number;
    timeline: Array<{ time: number; value: number }>;
  };
  transcode: {
    fps: number;
    processedFrames: number;
    totalFrames: number;
  };
}

// 质量指标
export interface QualityMetrics {
  psnr: number;
  ssim: number;
  bitrateDiff: number;
  resolutionMatch: boolean;
}

// FFmpeg 参数
export interface FFmpegParams {
  input: string[];
  videoCodec: string;
  audioCodec: string;
  bitrate?: string;
  resolution?: string;
  preset?: string;
  crf?: number;
  output: string;
}

// 预设
export interface Preset {
  id: string;
  name: string;
  category: 'format' | 'resolution' | 'codec';
  params: FFmpegParams;
}

// 测试结果
export interface TestResult {
  id: string;
  timestamp: number;
  inputVideo: VideoMetadata;
  outputVideo: VideoMetadata;
  preset: Preset;
  metrics: PerformanceMetrics;
  quality: QualityMetrics;
}

// 应用状态
export interface AppState {
  uploadedVideo: {
    file: File | null;
    metadata: VideoMetadata | null;
  };
  currentPreset: Preset | null;
  advancedMode: boolean;
  customParams: FFmpegParams;
  transcodeState: {
    isRunning: boolean;
    progress: number;
    metrics: PerformanceMetrics | null;
    logs: Array<{ time: number; message: string }>;
  };
  results: TestResult[];
}

// 转码日志
export interface TranscodeLog {
  time: number;
  message: string;
  level: 'info' | 'warning' | 'error';
}
