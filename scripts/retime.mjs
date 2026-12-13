/**
 * 时长重算器 —— 按"每秒多少字"把 12 个分镜的时长重新分配。
 * 依据：public/voiceover.md 的纯口播字数（scripts/count_narration.ps1 得出 675 字）。
 * 用法：node scripts/retime.mjs 6.0
 */
import { readFileSync } from "node:fs";

const CPS = Number(process.argv[2] ?? 6.0); // chars per second
const HEAD = 0.35; // 每段前后的呼吸留白（秒）
const TAIL = 0.45; // 段尾额外停留

const PARA = {
  s01: "我把我做视频的整个过程，做成了一条流水线。现在，我拿它本身，做一条视频。",
  s02: "整条流水线只有一个可信来源，就是这一个文件。所有 star 数、所有命令、所有踩坑，都写在里面。视频、封面、标题，全部从它派生。它里面没有的数字，一个字都不许出。",
  s03: "一个 skill 值不值得进内容，我只看三件事。热度能不能被你自己验证；它有没有一个真正的代价；以及，陌生人在十分钟里能不能装上。三条缺一条，直接淘汰。",
  s04: "这一次，真的值得一提的有五个。三十八万，六十九万，十六万，三十三万六千，还有二十万七千。",
  s05: "第一个，官方的文档四件套。它替你省掉的活是：你永远不用再手写 Office 解析。硬规则只有一条——上下标必须用标签，不能靠字体。代价是，它自己踩过这个坑，黑方块。",
  s06: "第二个是整套开发方法论，十五个 skill 串成一条流水线。它替你省掉的活是：从零做项目时，AI 不会乱写。硬规则是，每一步都不许跳。代价也在这里——改一行代码，它也要你走完全程。这条流程，是真的重。",
  s07: "第三个，把任意文件夹变成可以提问的图谱。它替你省掉的活是：陌生的大代码库，不用人肉一行行看。硬规则是，代码走语法树，不要钱。代价在别处——文档和论文要一个个过模型，可能烧掉几十万 token。",
  s08: "第四个，反 AI 味的页面设计。它替你省掉的活是：交出去的页面，第一次就能看。硬规则叫地板，不可豁免：禁止编造数据，禁止裸色值，禁止拿 emoji 当图标。代价是——它和同类工具会抢触发权。同类，只留一个。",
  s09: "第五个是目录，一千四百九十七个 skill，全部手挑。它替你省掉的活是：不知道装什么的时候，你有地方查。硬规则写得非常诚实：手挑，但没有审计。所以装之前，先扫一遍。带钩子的，先读脚本再装。",
  s10: "这一条，是整条流程里最容易被无视的一条。同类的 skill 只能留一个。你都装上，它们会抢触发权，最后一个都不生效。",
  s11: "发布之前还有五道门。数据一致，代价在场，陌生人十分钟能装上，冲突已经排掉，链接还活着。五条全过，才叫做完。",
  s12: "先立事实源，代价不能删，同类只留一个，字幕跟着音频走。",
};

const cjk = (s) => (s.match(/[\u4e00-\u9fa5]/g) ?? []).length;

let cursor = 0;
const rows = [];
for (const id of Object.keys(PARA)) {
  const n = cjk(PARA[id]);
  const dur = Math.max(3, Math.round((n / CPS + HEAD + TAIL) * 10) / 10);
  rows.push({ id, chars: n, from: Math.round(cursor * 10) / 10, dur, cps: Math.round((n / dur) * 100) / 100 });
  cursor += dur;
}

const total = Math.round(cursor * 10) / 10;
console.log(`target ${CPS} chars/sec  ->  total ${total}s`);
console.log("id   chars  from   dur   cps");
for (const r of rows) {
  console.log(
    `${r.id}  ${String(r.chars).padStart(4)}  ${String(r.from).padStart(5)}  ${String(r.dur).padStart(4)}  ${r.cps}`,
  );
}

const sb = readFileSync(new URL("../public/storyboard.md", import.meta.url), "utf8");
if (!sb.includes("## 全局节奏")) console.error("storyboard.md 结构变了，先看一眼再重排表");
