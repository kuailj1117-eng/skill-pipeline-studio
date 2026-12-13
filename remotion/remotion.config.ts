import { Config } from "@remotion/cli/config";

/**
 * 确定性渲染的三个硬开关。
 * 1. WebGL 后端显式指定 —— headless Chromium 在部分驱动上会回落到 SwiftShader，
 *    同一帧两次渲染出现色差。
 * 2. 视频编码走 libx264 CRF 15 —— 高光渐变在 18 以上会出色带。
 * 3. 中间帧用 png —— JPEG 在深色背景上会出块。
 */
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("png");
Config.setCodec("h264");
Config.setCrf(15);
Config.setPixelFormat("yuv420p");
Config.setOverwriteOutput(true);
Config.setEntryPoint("src/index.ts");
