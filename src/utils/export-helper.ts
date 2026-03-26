import type { TestResult } from '../types';

export function exportToCSV(results: TestResult[]): string {
  if (results.length === 0) {
    return 'No results to export';
  }

  const headers = [
    'ID',
    'Timestamp',
    'Input Codec',
    'Input Resolution',
    'Input Bitrate (kbps)',
    'Output Codec',
    'Output Resolution',
    'Output Bitrate (kbps)',
    'Total Duration (ms)',
    'Peak Memory (MB)',
    'Avg CPU (%)',
    'PSNR (dB)',
    'SSIM'
  ];

  const rows = results.map(result => [
    result.id,
    new Date(result.timestamp).toISOString(),
    result.inputVideo.codec,
    `${result.inputVideo.width}x${result.inputVideo.height}`,
    result.inputVideo.bitrate.toString(),
    result.outputVideo.codec,
    `${result.outputVideo.width}x${result.outputVideo.height}`,
    result.outputVideo.bitrate.toString(),
    result.metrics.totalDuration.toString(),
    result.metrics.memoryUsage.peak.toString(),
    result.metrics.cpuUsage.average.toString(),
    result.quality.psnr.toString(),
    result.quality.ssim.toString()
  ]);

  return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
}

export function exportToJSON(results: TestResult[]): string {
  return JSON.stringify(results, null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCSV(results: TestResult[], filename: string = 'results.csv'): void {
  const csv = exportToCSV(results);
  downloadFile(csv, filename, 'text/csv');
}

export function downloadJSON(results: TestResult[], filename: string = 'results.json'): void {
  const json = exportToJSON(results);
  downloadFile(json, filename, 'application/json');
}
