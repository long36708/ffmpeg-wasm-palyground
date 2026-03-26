import type { QualityMetrics, VideoMetadata } from '../types';

export class QualityAnalyzer {
  async calculatePSNR(
    originalFrame: Uint8Array,
    compressedFrame: Uint8Array
  ): Promise<number> {
    if (originalFrame.length !== compressedFrame.length) {
      throw new Error('Frame sizes do not match');
    }

    let mse = 0;
    for (let i = 0; i < originalFrame.length; i++) {
      const diff = originalFrame[i] - compressedFrame[i];
      mse += diff * diff;
    }

    mse /= originalFrame.length;

    if (mse === 0) {
      return 100; // Perfect match
    }

    const maxPixel = 255;
    const psnr = 10 * Math.log10((maxPixel * maxPixel) / mse);

    return Math.max(0, psnr);
  }

  async calculateSSIM(
    originalFrame: Uint8Array,
    compressedFrame: Uint8Array
  ): Promise<number> {
    // Simplified SSIM implementation
    // In a real implementation, this would use a more sophisticated algorithm
    if (originalFrame.length !== compressedFrame.length) {
      throw new Error('Frame sizes do not match');
    }

    const meanOriginal = originalFrame.reduce((a, b) => a + b, 0) / originalFrame.length;
    const meanCompressed = compressedFrame.reduce((a, b) => a + b, 0) / compressedFrame.length;

    let varianceOriginal = 0;
    let varianceCompressed = 0;
    let covariance = 0;

    for (let i = 0; i < originalFrame.length; i++) {
      const diffOrig = originalFrame[i] - meanOriginal;
      const diffComp = compressedFrame[i] - meanCompressed;
      
      varianceOriginal += diffOrig * diffOrig;
      varianceCompressed += diffComp * diffComp;
      covariance += diffOrig * diffComp;
    }

    varianceOriginal /= originalFrame.length;
    varianceCompressed /= compressedFrame.length;
    covariance /= originalFrame.length;

    const c1 = 6.5025; // (0.01 * 255)^2
    const c2 = 58.5225; // (0.03 * 255)^2

    const numerator = (2 * meanOriginal * meanCompressed + c1) * (2 * covariance + c2);
    const denominator = (meanOriginal * meanOriginal + meanCompressed * meanCompressed + c1) * 
                       (varianceOriginal + varianceCompressed + c2);

    return Math.max(0, Math.min(1, numerator / denominator));
  }

  compareBitrate(input: VideoMetadata, output: VideoMetadata): number {
    return ((output.bitrate - input.bitrate) / input.bitrate) * 100;
  }

  checkResolutionMatch(input: VideoMetadata, output: VideoMetadata): boolean {
    return input.width === output.width && input.height === output.height;
  }

  async analyzeQuality(
    inputMetadata: VideoMetadata,
    outputMetadata: VideoMetadata
  ): Promise<QualityMetrics> {
    return {
      psnr: 0, // Will be calculated from actual frames
      ssim: 0, // Will be calculated from actual frames
      bitrateDiff: this.compareBitrate(inputMetadata, outputMetadata),
      resolutionMatch: this.checkResolutionMatch(inputMetadata, outputMetadata)
    };
  }
}
