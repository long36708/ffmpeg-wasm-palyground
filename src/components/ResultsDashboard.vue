<template>
  <div class="results-dashboard">
    <h3>测试结果</h3>
    
    <div v-if="results.length === 0" class="empty-state">
      <p>暂无测试结果</p>
    </div>
    
    <div v-else class="results-content">
      <div class="metrics-summary">
        <div class="summary-card">
          <div class="summary-label">总耗时</div>
          <div class="summary-value">{{ formatDuration(metrics.totalDuration) }}</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">峰值内存</div>
          <div class="summary-value">{{ metrics.memoryUsage.peak }} MB</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">平均 CPU</div>
          <div class="summary-value">{{ Math.round(metrics.cpuUsage.average) }}%</div>
        </div>
        <div class="summary-card">
          <div class="summary-label">处理速度</div>
          <div class="summary-value">{{ Math.round(metrics.transcode.fps) }} FPS</div>
        </div>
      </div>
      
      <div class="charts-grid">
        <div ref="durationChart" class="chart-container"></div>
        <div ref="memoryChart" class="chart-container"></div>
        <div ref="cpuChart" class="chart-container"></div>
      </div>
      
      <div class="quality-section">
        <h4>质量指标</h4>
        <div class="quality-grid">
          <div class="quality-item">
            <span class="quality-label">PSNR</span>
            <span class="quality-value">{{ quality.psnr }} dB</span>
          </div>
          <div class="quality-item">
            <span class="quality-label">SSIM</span>
            <span class="quality-value">{{ quality.ssim }}</span>
          </div>
          <div class="quality-item">
            <span class="quality-label">码率变化</span>
            <span class="quality-value" :class="{ negative: quality.bitrateDiff < 0 }">
              {{ quality.bitrateDiff > 0 ? '+' : '' }}{{ quality.bitrateDiff }}%
            </span>
          </div>
          <div class="quality-item">
            <span class="quality-label">分辨率匹配</span>
            <span class="quality-value" :class="{ success: quality.resolutionMatch }">
              {{ quality.resolutionMatch ? '是' : '否' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import * as echarts from 'echarts';
import type { TestResult, PerformanceMetrics, QualityMetrics } from '../types';

const props = defineProps<{
  results: TestResult[];
}>();

const durationChart = ref<HTMLDivElement>();
const memoryChart = ref<HTMLDivElement>();
const cpuChart = ref<HTMLDivElement>();

const metrics = computed(() => {
  if (props.results.length === 0) {
    return {
      totalDuration: 0,
      memoryUsage: { peak: 0, average: 0 },
      cpuUsage: { average: 0, peak: 0 },
      transcode: { fps: 0, processedFrames: 0, totalFrames: 0 }
    } as PerformanceMetrics;
  }
  return props.results[props.results.length - 1].metrics;
});

const quality = computed(() => {
  if (props.results.length === 0) {
    return { psnr: 0, ssim: 0, bitrateDiff: 0, resolutionMatch: false } as QualityMetrics;
  }
  return props.results[props.results.length - 1].quality;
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

const initCharts = () => {
  if (!durationChart.value || !memoryChart.value || !cpuChart.value) return;
  
  // Duration Chart
  const durationInstance = echarts.init(durationChart.value);
  durationInstance.setOption({
    title: { text: '各阶段耗时', left: 'center' },
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      data: [
        { value: metrics.value.stages.loading, name: '加载' },
        { value: metrics.value.stages.decoding, name: '解码' },
        { value: metrics.value.stages.encoding, name: '编码' },
        { value: metrics.value.stages.output, name: '输出' }
      ],
      radius: ['40%', '70%']
    }]
  });
  
  // Memory Chart
  const memoryInstance = echarts.init(memoryChart.value);
  memoryInstance.setOption({
    title: { text: '内存使用趋势', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: metrics.value.memoryUsage.timeline.map((_, i) => i) },
    yAxis: { type: 'value', name: 'MB' },
    series: [{
      data: metrics.value.memoryUsage.timeline.map(t => t.value),
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.3 }
    }]
  });
  
  // CPU Chart
  const cpuInstance = echarts.init(cpuChart.value);
  cpuInstance.setOption({
    title: { text: 'CPU 使用率', left: 'center' },
    tooltip: { trigger: 'axis' },
    xAxis: { type: 'category', data: metrics.value.cpuUsage.timeline.map((_, i) => i) },
    yAxis: { type: 'value', name: '%', max: 100 },
    series: [{
      data: metrics.value.cpuUsage.timeline.map(t => t.value),
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.3 },
      itemStyle: { color: '#f44336' }
    }]
  });
  
  window.addEventListener('resize', () => {
    durationInstance.resize();
    memoryInstance.resize();
    cpuInstance.resize();
  });
};

watch(() => props.results, () => {
  initCharts();
}, { deep: true });

onMounted(() => {
  initCharts();
});
</script>

<style scoped>
.results-dashboard {
  padding: 20px;
  background-color: white;
  border-radius: 8px;
  border: 1px solid #ddd;
}

.results-dashboard h3 {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
}

.empty-state {
  padding: 40px;
  text-align: center;
  color: #666;
}

.metrics-summary {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.summary-card {
  padding: 16px;
  background-color: #f5f5f5;
  border-radius: 6px;
  text-align: center;
}

.summary-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}

.summary-value {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

.charts-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

.chart-container {
  height: 300px;
  background-color: #fafafa;
  border-radius: 6px;
  padding: 12px;
}

.quality-section h4 {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
}

.quality-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.quality-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  background-color: #f5f5f5;
  border-radius: 6px;
}

.quality-label {
  font-size: 12px;
  color: #666;
}

.quality-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.quality-value.negative {
  color: #4caf50;
}

.quality-value.success {
  color: #4caf50;
}

@media (max-width: 768px) {
  .metrics-summary,
  .quality-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .charts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
