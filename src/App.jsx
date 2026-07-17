import { useMemo, useState, useCallback } from "react";
import { Gantt, Willow } from "@svar-ui/react-gantt";
// 组件样式。注意：官方 quickstart 页漏写了这行，只有 styling 指南里有；
// 不引入的话甘特图会完全没有样式。all.css 含 Gantt 本体 + 工具栏等子组件样式，
// 另有一个只含本体的 "@svar-ui/react-gantt/style.css"。
import "@svar-ui/react-gantt/all.css";

import { tasks as rawTasks, links } from "./data/tasks";
import { columns } from "./config/columns";
import { VIEW_PRESETS, highlightToday } from "./config/scales";
import ViewSwitcher from "./components/ViewSwitcher";

export default function App() {
	const [view, setView] = useState("day");
	const preset = VIEW_PRESETS[view];

	// 图表时间范围：留出前后各一个月的余量，保证边缘任务条完整可见
	const { start, end } = useMemo(() => {
		const now = new Date();
		return {
			start: new Date(now.getFullYear(), now.getMonth() - 1, 1),
			end: new Date(now.getFullYear(), now.getMonth() + 2, 0),
		};
	}, []);

	/**
	 * 拖拽落库钩子。
	 * update-task 在拖动过程中会连续触发（inProgress: true），
	 * 只在 inProgress 为假时才是"拖拽结束"的最终值 —— 接后端时在这里调接口。
	 */
	const init = useCallback((api) => {
		api.on("update-task", ({ id, task, inProgress }) => {
			if (inProgress) return;
			const t = api.getTask(id);
			console.log("[工单更新]", {
				id,
				编号: t?.code,
				名称: t?.text,
				开始: t?.start,
				结束: t?.end,
				进度: t?.progress,
			});
		});
	}, []);

	return (
		<div className="pg-page">
			<header className="pg-header">
				<div>
					<h1 className="pg-title">生产工单甘特图</h1>
					<p className="pg-subtitle">
						SVAR React Gantt · 免费开源版（MIT）· 今天：
						{new Date().toLocaleDateString("zh-CN")}
					</p>
				</div>
				<ViewSwitcher view={view} onChange={setView} />
			</header>

			<main className="pg-chart">
				<Willow>
					<Gantt
						// key 绑定 view：切换刻度时强制重建组件。
						// scales 变化涉及内部时间轴重算，重建是最稳的做法。
						key={view}
						tasks={rawTasks}
						links={links}
						columns={columns}
						scales={preset.scales}
						cellWidth={preset.cellWidth}
						cellHeight={38}
						// 网格总宽要 >= 各列 width 之和（600），否则 flexgrow 列会被压扁到看不见
						gridWidth={620}
						start={start}
						end={end}
						// 今天高亮的第二半：把高亮打到图表列体（scales 的 css 只管表头格）
						highlightTime={highlightToday}
						init={init}
					/>
				</Willow>
			</main>
		</div>
	);
}
