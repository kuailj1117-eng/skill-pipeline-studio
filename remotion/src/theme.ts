/**
 * 颜色与字体：香槟金 + 深墨底。
 * 片子里任何颜色都从这里取，禁止组件里写裸色值（hallmark 的 Floor 规则，自己遵守）。
 */
export const C = {
  bg: "#07070A",
  bgSoft: "#0E0E13",
  ink: "#F4F3EF",
  inkDim: "#9C9AA4",
  inkFaint: "#55535E",
  gold: "#E8CFA0",
  goldDeep: "#C9A34E",
  goldHot: "#F6E6C0",
  red: "#E2563C",
  redSoft: "#7A2A1E",
  cyan: "#4FD8D0",
  line: "rgba(232,207,160,0.16)",
};

export const GRAD_GOLD = `linear-gradient(96deg, ${C.goldHot} 0%, ${C.gold} 42%, ${C.goldDeep} 100%)`;

export const FONT_SANS =
  '"Inter","HarmonyOS Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
export const FONT_MONO =
  '"JetBrains Mono","Cascadia Mono","Consolas",ui-monospace,monospace';

export const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
