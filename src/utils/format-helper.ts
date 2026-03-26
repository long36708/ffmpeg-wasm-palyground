export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatBitrate(kbps: number): string {
  return `${Math.round(kbps)} kbps`;
}

export function formatResolution(width: number, height: number): string {
  const resolution = `${width}x${height}`;
  
  if (width === 3840 && height === 2160) {
    return `${resolution} (4K)`;
  }
  if (width === 1920 && height === 1080) {
    return `${resolution} (1080p)`;
  }
  if (width === 1280 && height === 720) {
    return `${resolution} (720p)`;
  }
  
  return resolution;
}
