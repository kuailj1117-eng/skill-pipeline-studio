// 出成片：复用稳定的 prepareServer / internalOpenBrowser 路径，避免 CLI 在本机 Chrome 版本下踩坑。
import path from "node:path";
import fs from "node:fs";
import { RenderInternals, selectComposition, renderMedia } from "@remotion/renderer";
import { bundle } from "@remotion/bundler";

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const compId = process.argv[2] ?? "SkillPipeline";
const outFile = process.argv[3] ?? path.join(ROOT, "out", compId + ".mp4");
fs.mkdirSync(path.dirname(outFile), { recursive: true });

const started = Date.now();
const bundleLocation = await bundle({
  entryPoint: path.join(ROOT, "src", "index.ts"),
  publicDir: path.join(ROOT, "public"),
  onProgress: () => undefined,
  rootDir: ROOT,
});
console.log("BUNDLE", ((Date.now() - started) / 1000).toFixed(1) + "s", bundleLocation);

const server = await RenderInternals.prepareServer({
  webpackConfigOrServeUrl: bundleLocation,
  port: null,
  remotionRoot: ROOT,
  offthreadVideoThreads: 0,
  logLevel: "error",
  indent: false,
  offthreadVideoCacheSizeInBytes: null,
  binariesDirectory: null,
  forceIPv4: false,
  sampleRate: 48000,
});

const browser = await RenderInternals.internalOpenBrowser({
  browser: "chrome",
  chromiumOptions: { darkMode: false },
  forceDeviceScaleFactor: 1,
  indent: false,
  viewport: null,
  logLevel: "error",
  onBrowserDownload: () => undefined,
  chromeMode: "headless-shell",
});

const composition = await selectComposition({
  serveUrl: server.serveUrl,
  id: compId,
  puppeteerInstance: browser,
  logLevel: "error",
  timeoutInMilliseconds: 120000,
});
console.log("COMP", composition.id, composition.width + "x" + composition.height, composition.durationInFrames, "frames");

let last = -1;
await renderMedia({
  composition,
  serveUrl: server.serveUrl,
  codec: "h264",
  outputLocation: outFile,
  puppeteerInstance: browser,
  server,
  crf: 18,
  x264Preset: "medium",
  audioCodec: "aac",
  audioBitrate: "192k",
  imageFormat: "jpeg",
  jpegQuality: 92,
  concurrency: 4,
  logLevel: "error",
  timeoutInMilliseconds: 300000,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 100);
    if (pct !== last && pct % 10 === 0) {
      last = pct;
      console.log("PROGRESS", pct + "%", ((Date.now() - started) / 1000).toFixed(0) + "s");
    }
  },
});

await browser.close({ silent: true });
await server.closeServer(true);
const size = fs.existsSync(outFile) ? fs.statSync(outFile).size : 0;
console.log("OUT", outFile, (size / 1048576).toFixed(2) + "MB", ((Date.now() - started) / 1000).toFixed(0) + "s total");
