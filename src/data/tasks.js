/**
 * 生产工单假数据。
 *
 * 字段对齐 SVAR 的 ITask（@svar-ui/gantt-store 的 types.d.ts）：
 *   id / text / start / end / duration / progress / type / parent
 *   - progress 取值 0~100（整数百分比），不是 0~1
 *   - type 合法值：task | summary | milestone
 *   - summary 任务的 start/end 由子任务自动汇总，这里不写死
 *   - code 是业务自定义字段：ITask 有 [key: string]: any 索引签名，
 *     所以额外挂字段是官方支持的用法，网格列通过 getter/cell 取用
 *
 * 日期全部围绕"当前月"生成，保证今天的高亮一定落在可视范围内。
 */

const today = new Date();
const YEAR = today.getFullYear();
const MONTH = today.getMonth(); // 0-based

/** 取当前月的第 n 天（n 可为负/越界，Date 会自动进位到相邻月份） */
const d = (n) => new Date(YEAR, MONTH, n);

/** 工单编号：SCJH + 年份后两位 + 月 + 日 + 两位流水 */
const code = (day, seq) =>
	`SCJH${String(YEAR).slice(2)}${String(MONTH + 1).padStart(2, "0")}${String(
		day
	).padStart(2, "0")}${String(seq).padStart(2, "0")}`;

export const tasks = [
	// ── 产线 A：注塑成型 ───────────────────────────────────────────
	{ id: 1, text: "产线 A · 注塑成型", type: "summary", open: true },
	{ id: 11, parent: 1, text: "外壳注塑 - 上壳", code: code(2, 1), start: d(1), end: d(6), progress: 100, type: "task" },
	{ id: 12, parent: 1, text: "外壳注塑 - 下壳", code: code(4, 2), start: d(4), end: d(10), progress: 100, type: "task" },
	{ id: 13, parent: 1, text: "按键件注塑", code: code(8, 3), start: d(8), end: d(14), progress: 80, type: "task" },
	{ id: 14, parent: 1, text: "导光柱注塑", code: code(12, 4), start: d(12), end: d(18), progress: 45, type: "task" },
	{ id: 15, parent: 1, text: "模具保养停机", code: code(17, 5), start: d(17), end: d(19), progress: 0, type: "task" },

	// ── 产线 B：SMT 贴片 ──────────────────────────────────────────
	{ id: 2, text: "产线 B · SMT 贴片", type: "summary", open: true },
	{ id: 21, parent: 2, text: "主板贴片 - 首件", code: code(3, 1), start: d(3), end: d(7), progress: 100, type: "task" },
	{ id: 22, parent: 2, text: "主板贴片 - 批量", code: code(7, 2), start: d(7), end: d(16), progress: 70, type: "task" },
	{ id: 23, parent: 2, text: "电源板贴片", code: code(11, 3), start: d(11), end: d(20), progress: 35, type: "task" },
	{ id: 24, parent: 2, text: "AOI 光学检测", code: code(16, 4), start: d(16), end: d(22), progress: 20, type: "task" },
	{ id: 25, parent: 2, text: "回流焊炉温调试", code: code(20, 5), start: d(20), end: d(24), progress: 0, type: "task" },

	// ── 产线 C：总装与包装 ────────────────────────────────────────
	{ id: 3, text: "产线 C · 总装包装", type: "summary", open: true },
	{ id: 31, parent: 3, text: "整机总装 - 第一批", code: code(14, 1), start: d(14), end: d(21), progress: 40, type: "task" },
	{ id: 32, parent: 3, text: "整机总装 - 第二批", code: code(21, 2), start: d(21), end: d(28), progress: 0, type: "task" },
	{ id: 33, parent: 3, text: "老化测试", code: code(24, 3), start: d(24), end: d(29), progress: 0, type: "task" },
	{ id: 34, parent: 3, text: "包装入库", code: code(28, 4), start: d(28), end: d(32), progress: 0, type: "task" },
	{ id: 35, parent: 3, text: "出货检验 QC", code: code(30, 5), start: d(30), end: d(33), progress: 0, type: "task" },

	// ── 里程碑 ────────────────────────────────────────────────────
	{ id: 41, text: "月度交付节点", code: code(33, 9), start: d(33), type: "milestone" },
];

/**
 * 任务依赖连线。免费版支持 s2s / s2e / e2s / e2e 四种类型；
 * lag（延时）是 PRO 特性，这里不用。
 */
export const links = [
	{ id: 1, source: 11, target: 12, type: "e2s" },
	{ id: 2, source: 13, target: 14, type: "e2s" },
	{ id: 3, source: 21, target: 22, type: "e2s" },
	{ id: 4, source: 22, target: 24, type: "e2s" },
	{ id: 5, source: 22, target: 31, type: "e2s" },
	{ id: 6, source: 31, target: 32, type: "e2s" },
	{ id: 7, source: 32, target: 33, type: "e2s" },
	{ id: 8, source: 33, target: 34, type: "e2s" },
	{ id: 9, source: 34, target: 35, type: "e2s" },
	{ id: 10, source: 35, target: 41, type: "e2s" },
];
