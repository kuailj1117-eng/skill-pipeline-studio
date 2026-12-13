/**
 * 时间轴：全片 12 分镜。
 *
 * 【唯一手写源】下面的 SHOTS 表。
 * 时长与 cues 来自 scripts/retime.mjs 的重算结果（按 5.4 字/秒的真人配音语速，
 * 纯口播 675 字 → 全片 128.1s）。改语速/改稿只跑一次脚本、把表贴回来，别的手不要动。
 *
 * 【恒等式】对每个分镜：末句 cue = dur - 末句所需时长，视觉节拍由 blockAt() 从 cues 推导，
 * 所以「字幕已念完、画面还没亮」这种错位在结构上不会发生。
 */
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** 每分镜的固定呼吸留白（秒）：片头起手 + 片尾收口 */
export const HEAD_PAD = 0.35;
export const TAIL_PAD = 0.85;

export type Shot = {
  id: string;
  /** 秒 */
  from: number;
  dur: number;
  /** 字幕（= 配音原稿，一句一行） */
  lines: string[];
  label: string;
  /**
   * 每句的起始时刻（秒，相对分镜起点）——**集总表**。
   * 恒等式：末句 cue = dur - 末句所需时长。
   * 视觉节拍一律由 blockAt() 从 cues 推导，不再手写 at 帧。
   */
  cues: number[];
};

export const SHOTS: Shot[] = [
  {
    id: "s01",
    label: "片头",
    from: 0,
    dur: 6.2,
    lines: ["我把我做视频的整个过程，做成了一条流水线。", "现在，我拿它本身，做一条视频。"],
    cues: [0.35, 3.0],
  },
  {
    id: "s02",
    label: "事实源",
    from: 6.2,
    dur: 11.9,
    lines: [
      "整条流水线只有一个可信来源，就是这一个文件。",
      "所有 star 数、所有命令、所有踩坑，都写在里面。",
      "视频、封面、标题，全部从它派生。",
      "它里面没有的数字，一个字都不许出。",
    ],
    cues: [0.35, 3.1, 6.6, 9.3],
  },
  {
    id: "s03",
    label: "选品三筛",
    from: 18.1,
    dur: 11.5,
    lines: [
      "一个 skill 值不值得进内容，我只看三件事。",
      "热度能不能被你自己验证；它有没有一个真正的代价；以及，陌生人在十分钟里能不能装上。",
      "三条缺一条，直接淘汰。",
    ],
    cues: [0.35, 2.2, 8.6],
  },
  {
    id: "s04",
    label: "五件套总览",
    from: 29.6,
    dur: 7.3,
    lines: ["这一次，真的值得一提的有五个。", "三十八万，六十九万，十六万，三十三万六千，还有二十万七千。"],
    cues: [0.35, 2.3],
  },
  {
    id: "s05",
    label: "①anthropics/skills",
    from: 36.9,
    dur: 11.9,
    lines: [
      "第一个，官方的文档四件套。",
      "它替你省掉的活是：你永远不用再手写 Office 解析。",
      "硬规则只有一条——上下标必须用标签，不能靠字体。",
      "代价是，它自己踩过这个坑，黑方块。",
    ],
    cues: [0.35, 2.2, 5.6, 9.1],
  },
  {
    id: "s06",
    label: "②obra/superpowers",
    from: 48.8,
    dur: 14.3,
    lines: [
      "第二个是整套开发方法论，十五个 skill 串成一条流水线。",
      "它替你省掉的活是：从零做项目时，AI 不会乱写。",
      "硬规则是，每一步都不许跳。",
      "代价也在这里——改一行代码，它也要你走完全程。这条流程，是真的重。",
    ],
    cues: [0.35, 3.0, 7.4, 9.9],
  },
  {
    id: "s07",
    label: "③Graphify-Labs/graphify",
    from: 63.1,
    dur: 14.5,
    lines: [
      "第三个，把任意文件夹变成可以提问的图谱。",
      "它替你省掉的活是：陌生的大代码库，不用人肉一行行看。",
      "硬规则是，代码走语法树，不要钱。",
      "代价在别处——文档和论文要一个个过模型，可能烧掉几十万 token。",
    ],
    cues: [0.35, 3.1, 7.5, 10.0],
  },
  {
    id: "s08",
    label: "④Nutlope/hallmark",
    from: 77.6,
    dur: 14.3,
    lines: [
      "第四个，反 AI 味的页面设计。",
      "它替你省掉的活是：交出去的页面，第一次就能看。",
      "硬规则叫地板，不可豁免：禁止编造数据，禁止裸色值，禁止拿 emoji 当图标。",
      "代价是——它和同类工具会抢触发权。同类，只留一个。",
    ],
    cues: [0.35, 2.4, 5.4, 11.0],
  },
  {
    id: "s09",
    label: "⑤VoltAgent/awesome-agent-skills",
    from: 91.9,
    dur: 14.0,
    lines: [
      "第五个是目录，一千四百九十七个 skill，全部手挑。",
      "它替你省掉的活是：不知道装什么的时候，你有地方查。",
      "硬规则写得非常诚实：手挑，但没有审计。",
      "所以装之前，先扫一遍。带钩子的，先读脚本再装。",
    ],
    cues: [0.35, 3.2, 6.9, 9.4],
  },
  {
    id: "s10",
    label: "冲突排重",
    from: 105.9,
    dur: 8.7,
    lines: ["这一条，是整条流程里最容易被无视的一条。", "同类的 skill 只能留一个。你都装上，它们会抢触发权，最后一个都不生效。"],
    cues: [0.35, 3.0],
  },
  {
    id: "s11",
    label: "五质检",
    from: 114.6,
    dur: 8.7,
    lines: ["发布之前还有五道门。", "数据一致，代价在场，陌生人十分钟能装上，冲突已经排掉，链接还活着。", "五条全过，才叫做完。"],
    cues: [0.35, 1.8, 6.4],
  },
  {
    id: "s12",
    label: "收尾",
    from: 123.3,
    dur: 4.8,
    lines: ["先立事实源，代价不能删，同类只留一个，字幕跟着音频走。"],
    cues: [0.4],
  },
];

export const toFrames = (sec: number) => Math.round(sec * FPS);

/**
 * 每句字幕的绝对出现时刻（帧）。cues 是唯一来源；
 * 句子之间的宽松/紧凑完全由你配音的实际节奏决定。
 */
export const cueFrames = (shot: Shot): number[] => {
  const base = toFrames(shot.from);
  return shot.cues.map((c) => base + toFrames(c));
};

/**
 * 分镜内第 i 个「视觉块」该在第几帧开始。
 * 规则：块 0 永远跟着第一句字幕走；后面每块跟着对应句子的 cue，
 * 但**必须留出至少 8 帧的收口**（不能贴到分镜末帧才出现）。
 */
export const blockAt = (shot: Shot, i: number, blocks: number): number => {
  const lastFrame = toFrames(shot.dur);
  const tail = toFrames(TAIL_PAD);
  const span = Math.max(1, lastFrame - tail - toFrames(HEAD_PAD));
  if (i < shot.cues.length) return Math.min(toFrames(shot.cues[i]), lastFrame - tail - toFrames(0.5));
  const extra = blocks + 4 - shot.cues.length;
  const k = Math.max(1, i - shot.cues.length + 1);
  return Math.round(toFrames(HEAD_PAD) + (span * k) / extra);
};

export const TOTAL_SEC = SHOTS.reduce((s, x) => Math.max(s, x.from + x.dur), 0);
export const DURATION_IN_FRAMES = toFrames(TOTAL_SEC);

export const shotRange = (shot: Shot) => ({
  from: toFrames(shot.from),
  durationInFrames: toFrames(shot.dur),
});
