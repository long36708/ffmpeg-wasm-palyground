<template>
  <div id="app">
    <header class="app-header">
      <h1>FFmpeg.wasm 视频转码性能测试</h1>
      <div class="compatibility-indicator">
        <span :class="{ compatible: isCompatible, incompatible: !isCompatible }">
          {{ isCompatible ? '✓ 浏览器兼容' : '✗ 浏览器不兼容' }}
        </span>
      </div>
    </header>
    
    <main class="app-main">
      <section class="left-panel">
        <VideoUploader @upload="onVideoUpload" @error="onError" />
        
        <div v-if="videoMetadata" class="video-info">
          <h3>视频信息</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">时长</span>
              <span class="info-value">{{ formatDuration(videoMetadata.duration) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">分辨率</span>
              <span class="info-value">{{ formatResolution(videoMetadata.width, videoMetadata.height) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">编码</span>
              <span class="info-value">{{ videoMetadata.codec }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">比特率</span>
              <span class="info-value">{{ formatBitrate(videoMetadata.bitrate) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">帧率</span>
              <span class="info-value">{{ videoMetadata.fps }} FPS</span>
            </div>
            <div class="info-item">
              <span class="info-label">大小</span>
              <span class="info-value">{{ formatFileSize(videoMetadata.size) }}</span>
            </div>
          </div>
        </div>
        
        <PresetSelector @change="onPresetChange" />
        
        <AdvancedParams @apply="onAdvancedParamsApply" />
        
        <button
          class="start-button"
          :disabled="!canStart"
          @click="startTranscode"
        >
          {{ isRunning ? '转码中...' : '开始转码' }}
        </button>
        
        <button
          v-if="isRunning"
          class="cancel-button"
          @click="cancelTranscode"
        >
          取消
        </button>
      </section>
      
      <section class="right-panel">
        <ProgressMonitor
          :is-running="isRunning"
          :is-complete="isComplete"
          :progress="progress"
          :current-stage="currentStage"
          :completed-stages="completedStages"
          :stage-durations="stageDurations"
          :total-duration="totalDuration"
          :metrics="currentMetrics"
        />
        
        <ResultsDashboard :results="results" />
        
        <ExportButtons :results="results" @clear="clearResults" />
      </section>
    </main>
    
    <div v-if="error" class="error-toast">
      {{ error }}
      <button class="close-button" @click="error = ''">×</button>
    </div>
    
    <div v-if="success" class="success-toast">
      {{ success }}
      <button class="close-button" @click="success = ''">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import VideoUploader from './components/VideoUploader.vue';
import PresetSelector from './components/PresetSelector.vue';
import AdvancedParams from './components/AdvancedParams.vue';
import ProgressMonitor from './components/ProgressMonitor.vue';
import ResultsDashboard from './components/ResultsDashboard.vue';
import ExportButtons from './components/ExportButtons.vue';
import { FFmpegService } from './services/FFmpegService';
import { PerformanceMonitor } from './services/PerformanceMonitor';
import { QualityAnalyzer } from './services/QualityAnalyzer';
import { formatFileSize, formatDuration, formatBitrate, formatResolution } from './utils/format-helper';
import type { VideoMetadata, Preset, FFmpegParams, TestResult, PerformanceMetrics as PerfMetrics } from './types';

const isCompatible = ref(false);
const error = ref('');
const success = ref('');
const uploadedFile = ref<File | null>(null);
const videoMetadata = ref<VideoMetadata | null>(null);
const currentPreset = ref<Preset | null>(null);
const customParams = ref<FFmpegParams | null>(null);

const isRunning = ref(false);
const isComplete = ref(false);
const progress = ref(0);
const currentStage = ref('');
const completedStages = ref<string[]>([]);
const stageDurations = ref<Record<string, number>>({});
const totalDuration = ref(0);
const currentMetrics = ref<PerfMetrics | null>(null);

const results = ref<TestResult[]>([]);

const ffmpegService = new FFmpegService();
const perfMonitor = new PerformanceMonitor();
const qualityAnalyzer = new QualityAnalyzer();

const canStart = computed(() => {
  return uploadedFile.value !== null && (currentPreset.value !== null || customParams.value !== null);
});

onMounted(() => {
  checkCompatibility();
  loadFFmpeg();
});

const checkCompatibility = () => {
  isCompatible.value = typeof SharedArrayBuffer !== 'undefined';
};

const loadFFmpeg = async () => {
  try {
    await ffmpegService.load();
  } catch (err) {
    error.value = 'FFmpeg 加载失败: ' + (err as Error).message;
  }
};

const onVideoUpload = async (file: File) => {
  uploadedFile.value = file;
  
  // Extract video metadata using browser APIs
  const video = document.createElement('video');
  video.src = URL.createObjectURL(file);
  
  await new Promise((resolve) => {
    video.onloadedmetadata = () => {
      videoMetadata.value = {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        codec: 'unknown',
        bitrate: Math.round((file.size * 8) / video.duration / 1000),
        size: file.size,
        fps: 30 // Default assumption
      };
      resolve(null);
    };
  });
  
  URL.revokeObjectURL(video.src);
};

const onPresetChange = (preset: Preset) => {
  currentPreset.value = preset;
  customParams.value = null;
};

const onAdvancedParamsApply = (params: FFmpegParams) => {
  customParams.value = params;
  currentPreset.value = null;
};

const startTranscode = async () => {
  if (!uploadedFile.value) return;
  
  const params = customParams.value || currentPreset.value?.params;
  if (!params) return;
  
  isRunning.value = true;
  isComplete.value = false;
  progress.value = 0;
  currentStage.value = '';
  completedStages.value = [];
  stageDurations.value = {};
  totalDuration.value = 0;
  currentMetrics.value = null;
  
  perfMonitor.reset();
  perfMonitor.start();
  
  try {
    currentStage.value = 'loading';
    perfMonitor.startStage('loading');
    
    if (!ffmpegService.isLoaded()) {
      await ffmpegService.load();
    }
    
    // Write input file
    const arrayBuffer = await uploadedFile.value.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);
    await ffmpegService.writeFile('input.mp4', uint8Array);
    
    perfMonitor.endStage('loading');
    completedStages.value.push('loading');
    
    currentStage.value = 'decoding';
    perfMonitor.startStage('decoding');
    
    // Simulate progress updates (in real implementation, these come from FFmpeg)
    const progressInterval = setInterval(() => {
      if (progress.value < 90) {
        progress.value += 10;
      }
    }, 500);
    
    await ffmpegService.transcodeWithProgress(params, (p) => {
      progress.value = p * 100;
    });
    
    clearInterval(progressInterval);
    
    perfMonitor.endStage('decoding');
    completedStages.value.push('decoding');
    
    currentStage.value = 'encoding';
    perfMonitor.startStage('encoding');
    
    // Simulate encoding time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    perfMonitor.endStage('encoding');
    completedStages.value.push('encoding');
    
    currentStage.value = 'output';
    perfMonitor.startStage('output');
    
    // Read output file
    const outputData = await ffmpegService.readFile(params.output);
    
    perfMonitor.endStage('output');
    completedStages.value.push('output');
    
    // Create output metadata
    const outputMetadata = { ...videoMetadata.value! };
    outputMetadata.size = outputData.length;
    if (params.bitrate) {
      outputMetadata.bitrate = parseInt(params.bitrate);
    }
    if (params.resolution) {
      const [width, height] = params.resolution.split('x').map(Number);
      outputMetadata.width = width;
      outputMetadata.height = height;
    }
    
    perfMonitor.stop();
    const metrics = perfMonitor.getMetrics();
    currentMetrics.value = metrics;
    totalDuration.value = metrics.totalDuration;
    
    // Analyze quality
    const quality = await qualityAnalyzer.analyzeQuality(videoMetadata.value!, outputMetadata);
    
    // Save result
    const result: TestResult = {
      id: `test-${Date.now()}`,
      timestamp: Date.now(),
      inputVideo: videoMetadata.value!,
      outputVideo: outputMetadata,
      preset: currentPreset.value || { id: 'custom', name: '自定义', category: 'format', params },
      metrics,
      quality
    };
    
    results.value.push(result);
    
    isComplete.value = true;
    isRunning.value = false;
    success.value = '转码完成!';
    
  } catch (err) {
    error.value = '转码失败: ' + (err as Error).message;
    isRunning.value = false;
    perfMonitor.stop();
  }
};

const cancelTranscode = () => {
  isRunning.value = false;
  perfMonitor.stop();
  ffmpegService.terminate();
  success.value = '转码已取消';
};

const clearResults = () => {
  results.value = [];
  currentMetrics.value = null;
  totalDuration.value = 0;
  progress.value = 0;
  isComplete.value = false;
};

const onError = (msg: string) => {
  error.value = msg;
};
</script>

<style scoped>
#app {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.app-header {
  background-color: white;
  padding: 20px 40px;
  border-bottom: 1px solid #ddd;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.app-header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.compatibility-indicator {
  font-size: 14px;
}

.compatibility-indicator .compatible {
  color: #4caf50;
}

.compatibility-indicator .incompatible {
  color: #f44336;
}

.app-main {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 20px;
  padding: 20px;
  max-width: 1600px;
  margin: 0 auto;
}

.left-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.right-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.video-info {
  padding: 16px;
  background-color: white;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.video-info h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  color: #666;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.start-button,
.cancel-button {
  width: 100%;
  padding: 14px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.start-button {
  background-color: #1976d2;
  color: white;
}

.start-button:hover:not(:disabled) {
  background-color: #1565c0;
}

.start-button:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.cancel-button {
  background-color: #f44336;
  color: white;
}

.cancel-button:hover {
  background-color: #d32f2f;
}

.error-toast,
.success-toast {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 16px 20px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: slideIn 0.3s ease;
}

.error-toast {
  background-color: #f44336;
  color: white;
}

.success-toast {
  background-color: #4caf50;
  color: white;
}

.close-button {
  background: none;
  border: none;
  color: white;
  font-size: 20px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@media (max-width: 1024px) {
  .app-main {
    grid-template-columns: 1fr;
  }
}
</style>
