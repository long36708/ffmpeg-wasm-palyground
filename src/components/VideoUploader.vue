<template>
  <div class="video-uploader">
    <div
      class="upload-zone"
      :class="{ 'dragging': isDragging, 'has-file': hasFile }"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
      @click="selectFile"
    >
      <input
        ref="fileInput"
        type="file"
        accept="video/*"
        @change="onFileChange"
        style="display: none"
      />
      
      <div class="upload-content">
        <div v-if="!hasFile" class="upload-prompt">
          <svg class="upload-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <p>拖拽视频文件到此处</p>
          <p class="upload-hint">或点击选择文件</p>
          <p class="supported-formats">支持: MP4, WebM, MOV, AVI</p>
        </div>
        
        <div v-else class="file-info">
          <div class="file-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <div class="file-details">
            <p class="file-name">{{ file?.name }}</p>
            <p class="file-size">{{ formatFileSize }}</p>
          </div>
          <button class="remove-btn" @click.stop="removeFile" title="移除文件">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { formatFileSize as formatFileSizeUtil } from '../utils/format-helper';

const emit = defineEmits<{
  upload: [file: File];
  error: [error: string];
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const file = ref<File | null>(null);
const error = ref<string>('');

const hasFile = computed(() => file.value !== null);
const formatFileSize = computed(() => {
  return file.value ? formatFileSizeUtil(file.value.size) : '';
});

const onDragOver = () => {
  isDragging.value = true;
};

const onDragLeave = () => {
  isDragging.value = false;
};

const onDrop = (event: DragEvent) => {
  isDragging.value = false;
  error.value = '';
  
  const droppedFile = event.dataTransfer?.files[0];
  if (droppedFile) {
    validateAndUpload(droppedFile);
  }
};

const selectFile = () => {
  if (file.value) return;
  fileInput.value?.click();
};

const onFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const selectedFile = target.files?.[0];
  
  if (selectedFile) {
    validateAndUpload(selectedFile);
  }
  
  target.value = '';
};

const validateAndUpload = (selectedFile: File) => {
  error.value = '';
  
  if (!selectedFile.type.startsWith('video/')) {
    error.value = '请上传视频文件';
    emit('error', error.value);
    return;
  }
  
  const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
  if (selectedFile.size > maxSize) {
    error.value = '文件大小不能超过 2GB';
    emit('error', error.value);
    return;
  }
  
  file.value = selectedFile;
  emit('upload', selectedFile);
};

const removeFile = () => {
  file.value = null;
  error.value = '';
};
</script>

<style scoped>
.video-uploader {
  width: 100%;
}

.upload-zone {
  border: 2px dashed #ccc;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: #fafafa;
}

.upload-zone:hover {
  border-color: #1976d2;
  background-color: #f5f5f5;
}

.upload-zone.dragging {
  border-color: #1976d2;
  background-color: #e3f2fd;
}

.upload-zone.has-file {
  border-style: solid;
  border-color: #4caf50;
  background-color: #f1f8e9;
}

.upload-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.upload-icon {
  width: 64px;
  height: 64px;
  color: #666;
}

.upload-prompt p {
  margin: 4px 0;
  color: #333;
}

.upload-hint {
  color: #666;
  font-size: 14px;
}

.supported-formats {
  color: #999;
  font-size: 12px;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 400px;
  padding: 12px;
  background-color: white;
  border-radius: 6px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.file-icon {
  width: 40px;
  height: 40px;
  color: #4caf50;
  flex-shrink: 0;
}

.file-details {
  flex: 1;
  text-align: left;
}

.file-name {
  font-weight: 500;
  margin: 0 0 4px 0;
  word-break: break-all;
}

.file-size {
  font-size: 14px;
  color: #666;
  margin: 0;
}

.remove-btn {
  width: 32px;
  height: 32px;
  border: none;
  background-color: #f5f5f5;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.remove-btn:hover {
  background-color: #ffebee;
  color: #f44336;
}

.error-message {
  margin-top: 8px;
  padding: 8px 12px;
  background-color: #ffebee;
  color: #f44336;
  border-radius: 4px;
  font-size: 14px;
}
</style>
