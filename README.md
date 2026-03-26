# FFmpeg.wasm 视频转码性能测试

基于 Vue 3 和 ffmpeg.wasm 的浏览器端视频转码性能测试工具。

## 功能特性

- 📤 视频文件上传（拖拽或点击选择）
- ⚙️ 预设转码参数（格式转换、分辨率、编码器）
- 🔧 高级自定义参数
- 📊 完整性能监控（耗时、内存、CPU、各阶段分解）
- 📈 实时进度展示和可视化图表
- 📉 输出质量分析（PSNR、SSIM）
- 💾 导出测试结果（CSV/JSON）

## 浏览器要求

- Chrome/Edge 90+ (推荐)
- Firefox 88+
- 必须支持 `SharedArrayBuffer`

## 安装

```bash
npm install
```

## 开发

```bash
npm run dev
```

访问 http://localhost:5173

## 构建

```bash
npm run build
```

## 测试

```bash
npm test
```

## 注意事项

由于需要 `SharedArrayBuffer`，开发服务器已配置必要的响应头：
- `Cross-Origin-Embedder-Policy: require-corp`
- `Cross-Origin-Opener-Policy: same-origin`

## 技术栈

- Vue 3
- Vite
- TypeScript
- ffmpeg.wasm
- ECharts

## 许可证

MIT
