/**
 * 左侧网格列配置。
 *
 * 类型来自 IGanttColumn：
 *   id / header / width / align / flexgrow / resize / sort / hidden / template / cell / editor / getter
 *
 * 说明：
 * - id "text" 是特殊列 —— SVAR 在这一列渲染树形展开箭头和层级缩进，
 *   所以工单名称必须用 id:"text"，换个 id 就没有层级结构了。
 * - template 是 (value, task) => string，返回纯文本/HTML 字符串；
 *   需要 React 组件时用 cell 而不是 template。这里纯文本，用 template 足够。
 */

const pad = (n) => String(n).padStart(2, "0");

/** 日期列统一格式：MM-DD */
const fmtDate = (date) => (date ? `${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : "—");

export const columns = [
	{
		id: "text",
		header: "工单名称",
		flexgrow: 2,
		width: 200,
	},
	{
		id: "code",
		header: "工单编号",
		width: 130,
		align: "left",
		// summary / milestone 行没有工单编号，避免显示 undefined
		template: (v) => v || "—",
	},
	{
		id: "start",
		header: "开始",
		width: 72,
		align: "center",
		template: (v) => fmtDate(v),
	},
	{
		id: "end",
		header: "结束",
		width: 72,
		align: "center",
		template: (v) => fmtDate(v),
	},
	{
		id: "duration",
		header: "工期",
		width: 62,
		align: "center",
		template: (v) => (v ? `${v} 天` : "—"),
	},
	{
		id: "progress",
		header: "进度",
		width: 62,
		align: "center",
		// progress 是 0~100 的整数，直接加百分号
		template: (v) => (typeof v === "number" ? `${v}%` : "—"),
	},
];
