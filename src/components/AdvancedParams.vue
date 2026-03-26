<template>
  <div class="advanced-params">
    <button class="toggle-button" @click="isExpanded = !isExpanded">
      <span>高级参数</span>
      <svg class="chevron" :class="{ expanded: isExpanded }" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
    
    <div v-show="isExpanded" class="params-form">
      <div class="form-group">
        <label for="bitrate">码率</label>
        <input
          id="bitrate"
          v-model="params.bitrate"
          type="text"
          placeholder="例如: 2M, 1500k"
        />
        <span class="hint">例如: 2M (2 Mbps), 1500k (1500 kbps)</span>
      </div>
      
      <div class="form-group">
        <label for="resolution">分辨率</label>
        <input
          id="resolution"
          v-model="params.resolution"
          type="text"
          placeholder="例如: 1920x1080"
        />
        <span class="hint">例如: 1920x1080, 1280x720</span>
      </div>
      
      <div class="form-group">
        <label for="preset">编码预设</label>
        <select id="preset" v-model="params.preset">
          <option value="">默认</option>
          <option value="ultrafast">超快 (ultrafast)</option>
          <option value="superfast">超快 (superfast)</option>
          <option value="veryfast">很快 (veryfast)</option>
          <option value="faster">较快 (faster)</option>
          <option value="fast">快 (fast)</option>
          <option value="medium">中等 (medium)</option>
          <option value="slow">慢 (slow)</option>
          <option value="slower">较慢 (slower)</option>
          <option value="veryslow">很慢 (veryslow)</option>
        </select>
        <span class="hint">预设越慢，压缩效率越高，但转码时间越长</span>
      </div>
      
      <div class="form-group">
        <label for="crf">质量因子 (CRF)</label>
        <input
          id="crf"
          v-model.number="params.crf"
          type="number"
          min="0"
          max="51"
          step="1"
          placeholder="23"
        />
        <span class="hint">范围: 0-51，数值越小质量越高，默认 23</span>
      </div>
      
      <div class="form-group">
        <label for="audioCodec">音频编码器</label>
        <select id="audioCodec" v-model="params.audioCodec">
          <option value="aac">AAC</option>
          <option value="libopus">Opus</option>
          <option value="libmp3lame">MP3</option>
          <option value="copy">复制 (不转码)</option>
        </select>
      </div>
      
      <div class="form-actions">
        <button class="reset-button" @click="resetParams">重置为默认</button>
        <button class="apply-button" @click="applyParams">应用参数</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { FFmpegParams } from '../types';

const emit = defineEmits<{
  apply: [params: FFmpegParams];
}>();

const isExpanded = ref(false);
const params = reactive<Partial<FFmpegParams>>({
  bitrate: '',
  resolution: '',
  preset: '',
  crf: undefined,
  audioCodec: 'aac'
});

const applyParams = () => {
  const appliedParams: FFmpegParams = {
    input: ['-i', 'input.mp4'],
    videoCodec: 'libx264',
    audioCodec: params.audioCodec || 'aac',
    output: 'output.mp4'
  };
  
  if (params.bitrate) appliedParams.bitrate = params.bitrate;
  if (params.resolution) appliedParams.resolution = params.resolution;
  if (params.preset) appliedParams.preset = params.preset;
  if (params.crf !== undefined) appliedParams.crf = params.crf;
  
  emit('apply', appliedParams);
};

const resetParams = () => {
  params.bitrate = '';
  params.resolution = '';
  params.preset = '';
  params.crf = undefined;
  params.audioCodec = 'aac';
};
</script>

<style scoped>
.advanced-params {
  margin-top: 16px;
}

.toggle-button {
  width: 100%;
  padding: 12px 16px;
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.toggle-button:hover {
  background-color: #eeeeee;
}

.chevron {
  width: 20px;
  height: 20px;
  transition: transform 0.3s ease;
}

.chevron.expanded {
  transform: rotate(180deg);
}

.params-form {
  margin-top: 12px;
  padding: 16px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.form-group {
  margin-bottom: 16px;
}

.form-group:last-of-type {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  margin-bottom: 4px;
  font-size: 13px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.2s ease;
}

.form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: #1976d2;
}

.hint {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #666;
}

.form-actions {
  display: flex;
  gap: 8px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}

.reset-button,
.apply-button {
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.reset-button {
  background-color: #f5f5f5;
  color: #666;
}

.reset-button:hover {
  background-color: #eeeeee;
}

.apply-button {
  background-color: #1976d2;
  color: white;
}

.apply-button:hover {
  background-color: #1565c0;
}
</style>
