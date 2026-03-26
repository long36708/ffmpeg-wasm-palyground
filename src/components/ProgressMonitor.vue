<template>
  <div class="progress-monitor">
    <div class="progress-header">
      <h3>转码进度</h3>
      <span v-if="isRunning" class="status-badge running">进行中</span>
      <span v-else-if="isComplete" class="status-badge complete">已完成</span>
      <span v-else class="status-badge idle">未开始</span>
    </div>
    
    <div class="progress-bar-container">
      <div class="progress-bar" :style="{ width: `${progress}%` }">
        <span class="progress-text">{{ Math.round(progress) }}%</span>
      </div>
    </div>
    
    <div class="stage-indicators">
      <div
        v-for="stage in stages"
        :key="stage.id"
        class="stage-item"
        :class="{
          active: currentStage === stage.id,
          completed: completedStages.includes(stage.id)
        }"
      >
        <div class="stage-icon">{{ stage.icon }}</div>
        <span class="stage-name">{{ stage.name }}</span>
        <span v-if="stageDurations[stage.id]" class="stage-duration">
          {{ formatDuration(stageDurations[stage.id]) }}
        </span>
      </div>
    </div>
    
    <div v-if="isRunning || isComplete" class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">总耗时</div>
        <div class="metric-value">{{ formatDuration(totalDuration) }}</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">内存占用</div>
        <div class="metric-value">{{ memoryUsage }} MB</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">CPU 使用率</div>
        <div class="metric-value">{{ cpuUsage }}%</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">处理速度</div>
        <div class="metric-value">{{ fps }} FPS</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { PerformanceMetrics } from '../types';

const props = defineProps<{
  isRunning: boolean;
  isComplete: boolean;
  progress: number;
  currentStage: string;
  completedStages: string[];
  stageDurations: Record<string, number>;
  totalDuration: number;
  metrics: PerformanceMetrics | null;
}>();

const stages = [
  { id: 'loading', name: '加载', icon: '📥' },
  { id: 'decoding', name: '解码', icon: '🔓' },
  { id: 'encoding', name: '编码', icon: '🔒' },
  { id: 'output', name: '输出', icon: '📤' }
];

const memoryUsage = computed(() => {
  if (!props.metrics) return 0;
  return Math.round(props.metrics.memoryUsage.peak);
});

const cpuUsage = computed(() => {
  if (!props.metrics) return 0;
  return Math.round(props.metrics.cpuUsage.average);
});

const fps = computed(() => {
  if (!props.metrics) return 0;
  return Math.round(props.metrics.transcode.fps);
});

const formatDuration = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
  }
  return `${remainingSeconds}s`;
};
</script>

<style scoped>
.progress-monitor {
  padding: 20px;
  background-color: #fafafa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.progress-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.progress-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.status-badge.idle {
  background-color: #f5f5f5;
  color: #666;
}

.status-badge.running {
  background-color: #e3f2fd;
  color: #1976d2;
}

.status-badge.complete {
  background-color: #f1f8e9;
  color: #4caf50;
}

.progress-bar-container {
  height: 32px;
  background-color: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 20px;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #1976d2, #42a5f5);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: width 0.3s ease;
}

.progress-text {
  color: white;
  font-weight: 600;
  font-size: 14px;
}

.stage-indicators {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.stage-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 8px;
  border-radius: 6px;
  background-color: white;
  border: 2px solid #ddd;
  transition: all 0.3s ease;
}

.stage-item.active {
  border-color: #1976d2;
  background-color: #e3f2fd;
}

.stage-item.completed {
  border-color: #4caf50;
  background-color: #f1f8e9;
}

.stage-icon {
  font-size: 24px;
}

.stage-name {
  font-size: 12px;
  font-weight: 500;
  color: #333;
}

.stage-duration {
  font-size: 11px;
  color: #666;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.metric-card {
  padding: 12px;
  background-color: white;
  border-radius: 6px;
  text-align: center;
  border: 1px solid #ddd;
}

.metric-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.metric-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

@media (max-width: 768px) {
  .metrics-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .stage-item {
    padding: 8px 4px;
  }
  
  .stage-name {
    font-size: 10px;
  }
}
</style>
