import { VIEW_PRESETS, VIEW_ORDER } from "../config/scales";

/** 顶部视图切换按钮组：年 / 月 / 周 / 日 */
export default function ViewSwitcher({ view, onChange }) {
	return (
		<div className="pg-switcher" role="group" aria-label="时间刻度切换">
			{VIEW_ORDER.map((key) => (
				<button
					key={key}
					type="button"
					className={`pg-switcher__btn${view === key ? " is-active" : ""}`}
					aria-pressed={view === key}
					onClick={() => onChange(key)}
				>
					{VIEW_PRESETS[key].label}
				</button>
			))}
		</div>
	);
}
