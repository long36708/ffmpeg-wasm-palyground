<template>
  <div class="export-buttons">
    <button
      class="export-button csv"
      :disabled="results.length === 0"
      @click="exportCSV"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      导出 CSV
    </button>
    
    <button
      class="export-button json"
      :disabled="results.length === 0"
      @click="exportJSON"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      导出 JSON
    </button>
    
    <button
      class="export-button clear"
      :disabled="results.length === 0"
      @click="clearResults"
    >
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
      清空历史
    </button>
  </div>
</template>

<script setup lang="ts">
import { downloadCSV, downloadJSON } from '../utils/export-helper';
import type { TestResult } from '../types';

const props = defineProps<{
  results: TestResult[];
}>();

const emit = defineEmits<{
  clear: [];
}>();

const exportCSV = () => {
  const filename = `ffmpeg_test_results_${Date.now()}.csv`;
  downloadCSV(props.results, filename);
};

const exportJSON = () => {
  const filename = `ffmpeg_test_results_${Date.now()}.json`;
  downloadJSON(props.results, filename);
};

const clearResults = () => {
  if (confirm('确定要清空所有测试结果吗？')) {
    emit('clear');
  }
};
</script>

<style scoped>
.export-buttons {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.export-button {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
}

.export-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.icon {
  width: 18px;
  height: 18px;
}

.export-button.csv {
  background-color: #4caf50;
  color: white;
}

.export-button.csv:hover:not(:disabled) {
  background-color: #45a049;
}

.export-button.json {
  background-color: #2196f3;
  color: white;
}

.export-button.json:hover:not(:disabled) {
  background-color: #1976d2;
}

.export-button.clear {
  background-color: #f44336;
  color: white;
}

.export-button.clear:hover:not(:disabled) {
  background-color: #d32f2f;
}

@media (max-width: 768px) {
  .export-buttons {
    flex-direction: column;
  }
}
</style>
