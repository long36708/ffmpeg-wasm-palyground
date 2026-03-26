<template>
  <div class="preset-selector">
    <h3>选择转码预设</h3>
    
    <div class="tabs">
      <button
        v-for="category in categories"
        :key="category.id"
        class="tab-button"
        :class="{ active: activeCategory === category.id }"
        @click="activeCategory = category.id"
      >
        {{ category.name }}
      </button>
    </div>
    
    <div class="presets-grid">
      <div
        v-for="preset in filteredPresets"
        :key="preset.id"
        class="preset-card"
        :class="{ selected: selectedPreset?.id === preset.id }"
        @click="selectPreset(preset)"
      >
        <div class="preset-icon">{{ getIcon(preset.category) }}</div>
        <h4>{{ preset.name }}</h4>
        <p class="preset-description">{{ preset.description }}</p>
        <div class="preset-params">
          <span v-for="(value, key) in preset.params" :key="key">
            {{ formatParam(key, value) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import type { Preset } from '../types';

const emit = defineEmits<{
  change: [preset: Preset];
}>();

const activeCategory = ref<'format' | 'resolution' | 'codec'>('format');
const selectedPreset = ref<Preset | null>(null);

const categories = [
  { id: 'format', name: '格式转换' },
  { id: 'resolution', name: '分辨率' },
  { id: 'codec', name: '编码器对比' }
];

const presets: Preset[] = [
  // Format presets
  {
    id: 'format-mp4-h264',
    name: 'MP4/H.264',
    category: 'format',
    description: '最常用的视频格式',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      output: 'output.mp4'
    }
  },
  {
    id: 'format-webm-vp9',
    name: 'WebM/VP9',
    category: 'format',
    description: 'Web 优化的格式',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libvpx-vp9',
      audioCodec: 'libopus',
      output: 'output.webm'
    }
  },
  {
    id: 'format-mov-prores',
    name: 'MOV/ProRes',
    category: 'format',
    description: '高质量编码',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'prores_ks',
      audioCodec: 'aac',
      profile: '3',
      output: 'output.mov'
    }
  },
  
  // Resolution presets
  {
    id: 'res-720p',
    name: '720p',
    category: 'resolution',
    description: '1280x720 高清',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      resolution: '1280x720',
      output: 'output_720p.mp4'
    }
  },
  {
    id: 'res-1080p',
    name: '1080p',
    category: 'resolution',
    description: '1920x1080 全高清',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      resolution: '1920x1080',
      output: 'output_1080p.mp4'
    }
  },
  {
    id: 'res-4k',
    name: '4K',
    category: 'resolution',
    description: '3840x2160 超高清',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      resolution: '3840x2160',
      output: 'output_4k.mp4'
    }
  },
  
  // Codec presets
  {
    id: 'codec-h264',
    name: 'H.264',
    category: 'codec',
    description: '广泛兼容的编码器',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx264',
      audioCodec: 'aac',
      preset: 'medium',
      output: 'output_h264.mp4'
    }
  },
  {
    id: 'codec-h265',
    name: 'H.265/HEVC',
    category: 'codec',
    description: '高效压缩编码器',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libx265',
      audioCodec: 'aac',
      preset: 'medium',
      output: 'output_h265.mp4'
    }
  },
  {
    id: 'codec-vp9',
    name: 'VP9',
    category: 'codec',
    description: '开源高效编码器',
    params: {
      input: ['-i', 'input.mp4'],
      videoCodec: 'libvpx-vp9',
      audioCodec: 'libopus',
      output: 'output_vp9.webm'
    }
  }
];

const filteredPresets = computed(() => {
  return presets.filter(preset => preset.category === activeCategory.value);
});

const selectPreset = (preset: Preset) => {
  selectedPreset.value = preset;
  emit('change', preset);
};

const getIcon = (category: string) => {
  const icons = {
    format: '📁',
    resolution: '📐',
    codec: '🎬'
  };
  return icons[category as keyof typeof icons] || '⚙️';
};

const formatParam = (key: string, value: any) => {
  if (key === 'videoCodec') return `视频: ${value}`;
  if (key === 'audioCodec') return `音频: ${value}`;
  if (key === 'resolution') return `分辨率: ${value}`;
  if (key === 'preset') return `预设: ${value}`;
  return `${key}: ${value}`;
};
</script>

<style scoped>
.preset-selector {
  margin-top: 24px;
}

h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
}

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.tab-button {
  padding: 8px 16px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 14px;
}

.tab-button:hover {
  background-color: #f5f5f5;
}

.tab-button.active {
  background-color: #1976d2;
  color: white;
  border-color: #1976d2;
}

.presets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
}

.preset-card {
  padding: 16px;
  border: 2px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background-color: white;
}

.preset-card:hover {
  border-color: #1976d2;
  background-color: #f5f5f5;
}

.preset-card.selected {
  border-color: #4caf50;
  background-color: #f1f8e9;
}

.preset-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.preset-card h4 {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
}

.preset-description {
  margin: 0 0 12px 0;
  font-size: 13px;
  color: #666;
}

.preset-params {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.preset-params span {
  font-size: 11px;
  padding: 2px 6px;
  background-color: #f5f5f5;
  border-radius: 4px;
  color: #666;
}
</style>
