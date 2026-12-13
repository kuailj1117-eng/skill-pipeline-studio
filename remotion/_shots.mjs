import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { bundle } from "@remotion/bundler";
import { renderStill, RenderInternals } from "@remotion/renderer";

const nodeRequire = createRequire(import.meta.url);
const ROOT = "D:\\.dsh\\ungrouped\\skill-pipeline\\remotion";

const bundleLocation = await bundle({ entryPoint: path.join(ROOT, "src", "index.ts"), publicDir: path.join(ROOT, "public"), onProgress: () => undefined, rootDir: ROOT });
// 用真实 composition 元数据（帧数/宽高/fps），不自己瞎填 durationInFrames
const DI = RenderInternals;
const server = await DI.prepareServer({
  webpackConfigOrServeUrl: bundleLocation, port: null, remotionRoot: ROOT, offthreadVideoThreads: 0,
  logLevel: "error", indent: false, offthreadVideoCacheSizeInBytes: null, binariesDirectory: null, forceIPv4: false, sampleRate: 48000,
});
const browser = await DI.internalOpenBrowser({
  browser: "chrome", chromiumOptions: { darkMode: false }, forceDeviceScaleFactor: 1,
  indent: false, viewport: null, logLevel: "error", onBrowserDownload: () => undefined, chromeMode: "headless-shell",
});
const comps = await DI.internalGetCompositions({
  serveUrl: server.serveUrl, page: null, serializedInputPropsWithCustomSchema: JSON.stringify({}), envVariables: {},
  inputProps: {}, browserExecutable: null, puppeteerInstance: browser, timeoutInMilliseconds: 60000,
  logLevel: "error", indent: false, server, proxyPort: 0, chromiumOptions: { darkMode: false }, preferredEffectBackend: "auto",
});
const outDir = path.join(ROOT, "out", "shots");
fs.mkdirSync(outDir, { recursive: true });

for (const arg of process.argv.slice(2)) {
  const [compId, frameStr] = arg.split(":");
  const frame = Number(frameStr);
  const meta = comps.find((c) => c.id === compId);
  if (!meta) { console.log("SKIP unknown comp", compId); continue; }
  if (frame < 0 || frame >= meta.durationInFrames) { console.log("SKIP frame out of range", compId, frame, "max", meta.durationInFrames - 1); continue; }
  const output = path.join(outDir, `${compId}_${String(frame).padStart(5, "0")}.png`);
  if (fs.existsSync(output)) fs.unlinkSync(output);
  await renderStill({
    composition: meta,
    serveUrl: bundleLocation,
    output,
    frame,
    imageFormat: "png",
    overwrite: true,
    logLevel: "error",
    chromiumOptions: { darkMode: false },
    timeoutInMilliseconds: 240000,
    scale: 1,
  });
  console.log("SHOT", compId, frame, "->", path.basename(output), path.dirname(output));
}
process.exit(0);
