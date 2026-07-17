/**
 * 时间刻度（scales）配置 —— 年 / 月 / 周 / 日 四视图。
 *
 * 类型来自 @svar-ui/gantt-store 的 IScaleConfig：
 *   { unit: TLengthUnit; step: number; format?: ((date, next) => string) | string; css?: (date) => string }
 *
 * 两个刻意的实现选择：
 *
 * 1. format 一律用【函数】而不是字符串模板。
 *    官方文档对 format 的字符串方言自相矛盾（scales 页示例是 "%Y" 这类 strftime token，
 *    zoom 页示例却是 date-fns 的 "MMMM yyyy"）。函数签名在 .d.ts 里是明确的，
 *    用函数既绕开方言不确定性，又能直接输出中文刻度。
 *
 * 2. 今天高亮用 css 回调，不用 PRO 的 vertical markers。
 *    markers 属性在文档里明确标注 "available in PRO Edition only"，本项目不碰。
 *    css 回调拿到的是【每个刻度单元格的起始日期】，返回 class 名即可 —— 和官方
 *    高亮周末的做法同源，只是判定条件换成"这一格是否包含今天"。
 */

/** 当天 00:00，用于日期比较（避免时分秒干扰） */
const startOfToday = () => {
	const t = new Date();
	t.setHours(0, 0, 0, 0);
	return t;
};

/** 某周的周一 00:00（getDay() 里周日是 0，需要特殊处理） */
const startOfWeek = (date) => {
	const t = new Date(date);
	t.setHours(0, 0, 0, 0);
	const day = t.getDay();
	t.setDate(t.getDate() - (day === 0 ? 6 : day - 1));
	return t;
};

/**
 * 判断某个刻度单元格是否"包含今天"。
 * @param {Date} cellStart 单元格起始日期（css 回调的入参）
 * @param {"day"|"week"|"month"|"year"} unit 该刻度的粒度
 */
const cellHasToday = (cellStart, unit) => {
	const today = startOfToday();
	const c = new Date(cellStart);
	switch (unit) {
		case "day":
			return c.toDateString() === today.toDateString();
		case "week":
			return startOfWeek(c).getTime() === startOfWeek(today).getTime();
		case "month":
			return c.getFullYear() === today.getFullYear() && c.getMonth() === today.getMonth();
		case "year":
			return c.getFullYear() === today.getFullYear();
		default:
			return false;
	}
};

/** css 回调工厂：按粒度产出"今天这一格"的 class；周末额外加浅灰底 */
const todayCss = (unit) => (date) => {
	const classes = [];
	if (cellHasToday(date, unit)) classes.push("pg-today-cell");
	// 日视图下顺带标出周末（周六=6 / 周日=0），生产排程看休息日很常用
	if (unit === "day") {
		const wd = date.getDay();
		if (wd === 0 || wd === 6) classes.push("pg-weekend-cell");
	}
	return classes.join(" ");
};

// ── 中文格式化函数 ────────────────────────────────────────────────
const fmtYear = (d) => `${d.getFullYear()} 年`;
const fmtMonthLong = (d) => `${d.getFullYear()} 年 ${d.getMonth() + 1} 月`;
const fmtMonthShort = (d) => `${d.getMonth() + 1} 月`;
const fmtQuarter = (d) => `Q${Math.floor(d.getMonth() / 3) + 1}`;
const fmtDay = (d) => String(d.getDate());
/** 周刻度显示为区间，例如 "7/13–7/19"，比单纯周序号更直观 */
const fmtWeekRange = (d) => {
	const s = startOfWeek(d);
	const e = new Date(s);
	e.setDate(e.getDate() + 6);
	return `${s.getMonth() + 1}/${s.getDate()}–${e.getMonth() + 1}/${e.getDate()}`;
};

/**
 * 四套视图预设。cellWidth 一并给出：粒度越粗，格子给得越宽，
 * 否则年视图的格子会被压到看不清标签。
 */
export const VIEW_PRESETS = {
	day: {
		label: "日",
		cellWidth: 44,
		scales: [
			{ unit: "month", step: 1, format: fmtMonthLong },
			{ unit: "day", step: 1, format: fmtDay, css: todayCss("day") },
		],
	},
	week: {
		label: "周",
		cellWidth: 110,
		scales: [
			{ unit: "month", step: 1, format: fmtMonthLong },
			{ unit: "week", step: 1, format: fmtWeekRange, css: todayCss("week") },
		],
	},
	month: {
		label: "月",
		cellWidth: 90,
		scales: [
			{ unit: "year", step: 1, format: fmtYear },
			{ unit: "month", step: 1, format: fmtMonthShort, css: todayCss("month") },
		],
	},
	year: {
		label: "年",
		cellWidth: 70,
		scales: [
			{ unit: "year", step: 1, format: fmtYear },
			{ unit: "quarter", step: 1, format: fmtQuarter, css: todayCss("month") },
		],
	},
};

export const VIEW_ORDER = ["year", "month", "week", "day"];

/**
 * highlightTime：把高亮从"表头那一格"延伸到"图表列体"。
 *
 * scales 的 css 回调只作用于表头单元格；要让今天在任务条区域也有一条竖线/底色，
 * 需要这个免费属性（签名 (date, unit) => string，见 IConfig）。
 * 两者配合才是完整的"今天高亮"，且都不属于 PRO。
 */
export const highlightToday = (date, unit) => {
	if (unit === "day" && cellHasToday(date, "day")) return "pg-today-column";
	return "";
};
