# FFmpeg.wasm 视频转码性能测试项目设计文档

**创建日期**: 2026-03-26
**项目名称**: FFmpeg.wasm 视频转码性能极限研究
**技术栈**: Vue 3 + Vite + TypeScript + ffmpeg.wasm + ECharts

---

## 1. 项目目标

研究 ffmpeg.wasm 在浏览器端的转码性能极限，通过完整的性能指标和输出质量对比，评估其在实际应用中的可行性。

### 核心功能
- 支持用户上传自定义视频进行转码测试
- 采集完整的性能指标（总耗时、内存占用、CPU使用率、各阶段耗时分解）
- 进行输出质量分析（PSNR、SSIM）
- 提供预设转码参数和高级自定义参数模式
- 实时展示测试结果，支持导出为 CSV/JSON

---

## 2. 技术方案

### 2.1 技术栈选择

**核心依赖**:
- Vue 3.4.0 (Composition API + TypeScript)
- Vite 5.0.0 (构建工具)
- @ffmpeg/ffmpeg 0.12.10 (FFmpeg WASM 核心)
- @ffmpeg/util 0.12.1 (工具库)
- ECharts 5.5.0 (数据可视化)

**开发依赖**:
- @vitejs/plugin-vue 5.0.0 (Vue 插件)
- TypeScript 5.3.0 (类型检查)
- Vitest 1.0.0 (单元测试)

### 2.2 架构设计

```
┌─────────────────────────────────────────┐
│         Vue 3 App (主线程)               │
│  ┌──────────────────────────────────┐   │
│  │   UI Components                  │   │
│  │  - VideoUploader                 │   │
│  │  - PresetSelector                │   │
│  │  - AdvancedParams (高级模式)     │   │
│  │  - ProgressMonitor               │   │
│  │  - ResultsDashboard              │   │
│  │  - ExportButtons                 │   │
│  └──────────────────────────────────┘   │
│              ↓                           │
│  ┌──────────────────────────────────┐   │
│  │   PerformanceMonitor Service     │   │
│  │  - 性能数据采集                  │   │
│  │  - 质量分析 (PSNR/SSIM)          │   │
│  │  - 内存/CPU监控                  │   │
│  └──────────────────────────────────┘   │
└─────────────────────────────────────────┘
              ↓ (postMessage)
┌─────────────────────────────────────────┐
│     Shared FFmpeg Worker                 │
│  - ffmpeg.wasm 核心加载                │
│  - 转码任务执行                        │
│  - 进度事件回调                        │
└─────────────────────────────────────────┘
```

### 2.3 数据流

1. **视频上传**: 用户上传视频 → 预览 + 元数据提取
2. **参数配置**: 选择预设/自定义参数 → 构建 FFmpeg 命令
3. **转码执行**: 启动转码 → Worker 执行 → 实时进度回调
4. **性能监控**: 采集性能数据 → 实时更新 UI
5. **质量分析**: 转码完成 → 质量分析 → 结果汇总
6. **结果导出**: 导出 CSV/JSON

---

## 3. 组件设计

### 3.1 VideoUploader 组件

**功能**: 视频文件拖拽上传、格式校验、元数据预览

**接口**:
- `@upload`: 返回 `{ file: File, metadata: VideoMetadata }`
- `@error`: 上传错误处理

**元数据字段**:
- `duration`: 时长（秒）
- `width`, `height`: 分辨率
- `codec`: 编码格式
- `bitrate`: 比特率 (kbps)
- `size`: 文件大小 (bytes)
- `fps`: 帧率

### 3.2 PresetSelector 组件

**预设分类**:

**格式转换**:
- MP4/H.264
- WebM/VP9
- MOV/ProRes

**分辨率缩放**:
- 720p (1280x720)
- 1080p (1920x1080)
- 4K (3840x2160)
- 自定义

**编码器对比**:
- H.264 (libx264)
- H.265 (libx265)
- VP9 (libvpx-vp9)
- AV1 (libaom-av1)

**接口**:
- `@change`: 返回预设参数对象

### 3.3 AdvancedParams 组件

**功能**: 高级模式下可调整的参数

**可调参数**:
- 比特率 (bitrate)
- GOP 大小 (g)
- 预设质量 (preset: ultrafast, superfast, veryfast, faster, fast, medium, slow, slower, veryslow)
- 调优参数 (tune: film, animation, grain, stillimage, fastdecode, zerolatency)
- 音频编码 (aac, libopus, libmp3lame)

**特性**:
- 仅在选择"高级模式"时显示
- 提供参数验证和建议值
- 实时参数预览

### 3.4 ProgressMonitor 组件

**功能**: 实时显示转码进度和系统状态

**显示内容**:
- 转码进度：进度条 + 百分比
- 当前耗时：秒
- 内存占用：当前值 + 峰值
- CPU 使用率：百分比

**阶段分解**:
- 加载阶段
- 解码阶段
- 编码阶段
- 输出阶段

### 3.5 ResultsDashboard 组件

**功能**: 展示转码结果和质量分析

**性能指标卡片**:
- 总耗时
- 峰值内存
- 平均 CPU 使用率
- 各阶段耗时对比

**ECharts 图表**:
- 耗时对比柱状图
- 内存趋势折线图
- CPU 使用率折线图

**质量指标**:
- PSNR (峰值信噪比)
- SSIM (结构相似性指数)
- 文件大小对比
- 码率变化百分比

### 3.6 ExportButtons 组件

**功能**: 导出测试结果

**导出选项**:
- **导出 CSV**: 包含所有性能指标，表格格式
- **导出 JSON**: 结构化测试数据，包含完整元数据
- **导出原始日志**: FFmpeg 执行日志

**导出范围**:
- 当前测试结果
- 全部历史结果

---

## 4. 性能监控设计

### 4.1 性能指标结构

```typescript
interface PerformanceMetrics {
  // 时间指标
  totalDuration: number;        // 总耗时 (ms)
  stages: {
    loading: number;            // WASM 加载耗时
    decoding: number;           // 解码阶段耗时
    encoding: number;           // 编码阶段耗时
    output: number;             // 输出阶段耗时
  };
  
  // 内存指标
  memoryUsage: {
    initial: number;            // 初始内存 (MB)
    peak: number;              // 峰值内存 (MB)
    average: number;           // 平均内存 (MB)
    timeline: Array<{time: number, value: number}>;  // 内存趋势
  };
  
  // CPU 指标
  cpuUsage: {
    average: number;            // 平均使用率 (%)
    peak: number;              // 峰值使用率 (%)
    timeline: Array<{time: number, value: number}>;  // CPU 趋势
  };
  
  // 转码指标
  transcode: {
    fps: number;               // 平均处理帧率
    processedFrames: number;    // 已处理帧数
    totalFrames: number;       // 总帧数
  };
}
```

### 4.2 质量分析结构

```typescript
interface QualityMetrics {
  psnr: number;                // 峰值信噪比 (dB)
  ssim: number;                // 结构相似性指数 (0-1)
  bitrateDiff: number;         // 码率变化 (%)
  resolutionMatch: boolean;    // 分辨率是否匹配
}
```

### 4.3 实现方式

- **精确计时**: 使用 `performance.now()` API
- **内存监控**: 通过 `performance.memory` API (Chrome)
- **Worker 通信**: 定期上报进度和状态
- **CPU 采样**: 使用 `requestAnimationFrame` 采样

---

## 5. 数据结构与状态管理

### 5.1 应用状态

```typescript
interface AppState {
  uploadedVideo: {
    file: File | null;
    metadata: VideoMetadata | null;
  };
  
  currentPreset: Preset | null;
  advancedMode: boolean;
  customParams: FFmpegParams;
  
  transcodeState: {
    isRunning: boolean;
    progress: number;
    metrics: PerformanceMetrics | null;
    logs: TranscodeLog[];
  };
  
  results: TestResult[];  // 历史测试结果
}
```

### 5.2 视频元数据

```typescript
interface VideoMetadata {
  duration: number;        // 秒
  width: number;
  height: number;
  codec: string;
  bitrate: number;         // kbps
  size: number;           // bytes
  fps: number;
}
```

### 5.3 测试结果

```typescript
interface TestResult {
  id: string;
  timestamp: number;
  inputVideo: VideoMetadata;
  outputVideo: VideoMetadata;
  preset: Preset;
  metrics: PerformanceMetrics;
  quality: QualityMetrics;
}
```

### 5.4 FFmpeg 参数结构

```typescript
interface FFmpegParams {
  input: string[];         // 输入参数
  videoCodec: string;      // 视频编码器
  audioCodec: string;      // 音频编码器
  bitrate?: string;        // 比特率
  resolution?: string;     // 分辨率
  preset?: string;         // 编码预设
  crf?: number;            // 质量因子
  output: string;          // 输出文件名
}
```

---

## 6. 错误处理与边界情况

### 6.1 错误处理策略

```typescript
interface ErrorHandler {
  // 文件验证错误
  handleFileError: (error: FileError) => void;
  
  // FFmpeg 执行错误
  handleFFmpegError: (error: FFmpegError) => void;
  
  // 性能监控异常
  handleMonitorError: (error: MonitorError) => void;
  
  // 浏览器兼容性错误
  handleCompatibilityError: (error: CompatibilityError) => void;
}
```

### 6.2 边界情况处理

1. **大文件上传**: 限制最大 2GB，提示文件过大
2. **不支持的格式**: 检测并提示支持的格式列表
3. **内存不足**: 监控内存使用，接近上限时警告
4. **Worker 加载失败**: 提供重试机制和降级方案
5. **跨线程通信失败**: 捕获异常并显示友好提示
6. **用户中断**: 支持取消转码操作
7. **WASM 加载超时**: 设置 30 秒超时，提供重试

### 6.3 用户提示设计

- **成功**: 绿色提示框，2 秒自动消失
- **警告**: 黄色提示框，用户手动关闭
- **错误**: 红色提示框，显示详细错误信息和建议解决方案

---

## 7. UI/UX 设计

### 7.1 布局结构

```
┌─────────────────────────────────────────────┐
│  顶部：标题 + 兼容性状态指示器               │
├─────────────────────────────────────────────┤
│  左侧面板 (40%)                             │
│  ┌─────────────────────────────────────┐   │
│  │  1. 视频上传区 (拖拽 + 文件选择)    │   │
│  │  2. 视频信息预览卡片                │   │
│  │  3. 预设选择器 (标签页切换)          │   │
│  │  4. 高级参数 (可折叠)                │   │
│  │  5. 开始转码按钮                    │   │
│  └─────────────────────────────────────┘   │
│  右侧面板 (60%)                             │
│  ┌─────────────────────────────────────┐   │
│  │  转码状态区 (进度 + 实时监控)        │   │
│  │  ┌───────────────────────────────┐  │   │
│  │  │ 性能指标卡片 (4个一组)         │  │   │
│  │  │ ECharts图表 (耗时/内存/CPU)    │  │   │
│  │  │ 质量指标对比                   │  │   │
│  │  └───────────────────────────────┘  │   │
│  │  操作区 (导出按钮 + 清空历史)       │   │
│  └─────────────────────────────────────┘   │
└─────────────────────────────────────────────┘
```

### 7.2 交互细节

- 拖拽上传时高亮显示上传区
- 转码进行中禁用开始按钮，显示取消按钮
- 实时更新进度条和数值（每 500ms）
- 图表支持缩放和悬停查看详情
- 导出前提示选择导出范围（单次/全部历史）

### 7.3 响应式设计

- **移动端**: 上下布局，简化图表
- **平板**: 左右布局，调整面板宽度比例
- **桌面**: 完整功能展示

---

## 8. 测试策略

### 8.1 单元测试

- **PerformanceMonitor Service**: 测试数据采集准确性、计时精度
- **参数构建逻辑**: 测试 FFmpeg 命令生成正确性
- **工具函数**: 测试格式转换、数据计算等

### 8.2 集成测试

- **完整转码流程**: 上传 → 转码 → 监控 → 结果展示
- **性能数据完整性**: 验证所有指标都被正确采集
- **导出功能**: 验证 CSV/JSON 格式正确性

### 8.3 浏览器兼容性测试

- Chrome/Edge 90+ (主要目标，支持 SharedArrayBuffer)
- Firefox 88+ (支持 SharedArrayBuffer)
- Safari (可能不支持，显示兼容性提示)

### 8.4 性能基准测试

- **小视频** (< 10MB): 测试基本功能
- **中等视频** (10-100MB): 测试典型使用场景
- **大视频** (100MB-1GB): 测试性能极限

---

## 9. 项目结构

```
src/
├── components/           # Vue 组件
│   ├── VideoUploader.vue
│   ├── PresetSelector.vue
│   ├── AdvancedParams.vue
│   ├── ProgressMonitor.vue
│   ├── ResultsDashboard.vue
│   └── ExportButtons.vue
├── services/            # 服务层
│   ├── PerformanceMonitor.ts
│   ├── FFmpegService.ts
│   └── QualityAnalyzer.ts
├── workers/             # Worker 脚本
│   └── ffmpeg.worker.ts
├── types/               # TypeScript 类型
│   └── index.ts
├── utils/               # 工具函数
│   ├── ffmpeg-builder.ts
│   ├── format-helper.ts
│   └── export-helper.ts
├── App.vue
└── main.ts
```

---

## 10. 浏览器要求

### 10.1 最低要求

- Chrome/Edge 90+ (推荐)
- Firefox 88+
- 必须支持 `SharedArrayBuffer` 和 `cross-origin-isolation`

### 10.2 服务器配置

需要配置以下响应头以支持 SharedArrayBuffer:

```
Cross-Origin-Embedder-Policy: require-corp
Cross-Origin-Opener-Policy: same-origin
```

### 10.3 兼容性检测

应用启动时检测浏览器兼容性，不支持时显示友好提示。

---

## 11. 实施计划

本设计文档已通过用户确认，下一步将编写详细的实现计划。

**设计评审通过时间**: 2026-03-26
**下一步**: 调用 writing-plans 技能创建实施计划
