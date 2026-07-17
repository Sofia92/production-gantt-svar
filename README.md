# 生产工单甘特图（React + Vite + SVAR React Gantt 免费版）

基于 **React 18 + Vite + [SVAR React Gantt](https://docs.svar.dev/react/gantt/) 免费开源版（MIT）** 的生产工单甘特图。
左侧业务网格 + 右侧时间轴，支持 年/月/周/日 四视图切换、今天高亮、进度可视化、拖拽调期。

> 全程只用免费版能力，未引入任何 PRO 特性。

## 为什么是 SVAR 而不是 DHTMLX

同目录下的 `../production-gantt/` 是同一需求的 **DHTMLX 社区版** 实现。两者最大的差别在授权：

| | DHTMLX 社区版 | SVAR 免费版 |
| --- | --- | --- |
| 授权 | **GPL**（衍生作品需开源） | **MIT**（商用无传染性） |
| 包名 | `dhtmlx-gantt` | `@svar-ui/react-gantt` |

商业项目要避开 GPL 传染性时用本项目。注意 SVAR 的**旧包 `wx-react-gantt` 是 GPLv3 且官方已废弃**，
废弃提示原文就是让人迁到 MIT 的 `@svar-ui/react-gantt`，不要装错包。

## 安装与运行

```bash
cd production-gantt-svar
npm install
npm run dev      # 开发预览 http://localhost:5174（自动打开）
npm run build    # 生产构建，产物在 dist/
npm run preview  # 预览构建产物
```

Node 18+（开发环境用的是 Node 22 + npm 10）。

## 部署（GitHub Pages）

推到 `main` 会自动触发 `.github/workflows/deploy-pages.yml` 构建并发布到
<https://sofia92.github.io/production-gantt-svar/>，也可在 Actions 页面手动 `workflow_dispatch`。

**首次使用需要先启用 Pages**（一次性，只需点一次）：
Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。

> 为什么不能让 workflow 自己调 API 建站？
> `actions/configure-pages` 的 `enablement: true` 在 action.yml 里明确写着
> "This option requires a token other than `GITHUB_TOKEN` to be provided"。
> 建站要调 `POST /repos/{owner}/{repo}/pages`，需要 `administration:write`，
> 而 workflow 的 `permissions:` 里没有 `administration` 这个 key —— 默认 `GITHUB_TOKEN`
> 拿不到该权限（官方 issue #40 即此问题，最终以补文档收场）。
> 要自动建站只能挂一个带 admin 权限的 PAT secret，比点一次设置更麻烦、且多一个长期高权限凭据，
> 因此本项目选择手动启用一次。

**子路径部署的坑**：站点在 `/<repo>/` 子路径下，Vite 的 `base` 必须跟着改，否则资源全 404。
本项目由 CI 把 `configure-pages` 输出的 `base_path` 通过 `PAGES_BASE` 环境变量传给
`vite.config.js`（见其中注释），本地开发不设该变量、走默认 `/`。
因此 workflow 里 `configure-pages` **必须排在 build 之前** —— 官方 Vite 示例把它放在 build 之后，
那样 `base_path` 根本来不及被消费。

## 目录结构

```
src/
  main.jsx              入口
  App.jsx               组装页面：视图 state、Gantt props、拖拽落库钩子
  components/
    ViewSwitcher.jsx    顶部 年/月/周/日 按钮组
  config/
    scales.js           四套时间刻度预设 + 今天高亮的两个回调
    columns.js          左侧网格列定义
  data/
    tasks.js            18 条 mock 工单 + 依赖连线（数据与组件分离）
  styles/
    app.css             页面骨架 + 今天高亮样式 + 任务条微调
```

## 功能对照

| 需求 | 实现 | 位置 |
| --- | --- | --- |
| 左侧网格 + 右侧时间轴 | SVAR 单组件内置，行高/滚动自动联动 | 库能力 |
| 网格列：名称/编号/起止/工期/进度 | `columns` 配置，`template` 做中文格式化 | `config/columns.js` |
| 层级（产线汇总 → 工单） | `type:"summary"` + `parent`，起止由子任务自动汇总 | `data/tasks.js` |
| 年/月/周/日 视图切换 | 四套 `scales` 预设 + `key={view}` 重建组件 | `config/scales.js` / `App.jsx` |
| 今天高亮（不用 PRO markers） | `scales[].css` 回调（表头格）+ `highlightTime`（图表列体） | `config/scales.js` |
| 周末浅灰底 | 同一个 `scales[].css` 回调 | `config/scales.js` |
| 进度可视化 + 拖拽调进度 | `progress` 字段（**0~100**）+ 免费版自带进度把手 | `data/tasks.js` |
| 拖拽平移 / 拖两端 resize | 免费版自带 | 库能力 |
| 首屏对准今天 | `init` 里 `api.exec("scroll-chart", { date })` | `App.jsx` |
| 拖拽后拿到新值 | `api.on("update-task")`，过滤 `inProgress` | `App.jsx` |

## 接真实后端：改两处

### 1. 数据源

`src/data/tasks.js` 现在导出写死的 `tasks` / `links`。换成接口时，把 App 改成异步加载即可，
**组件层不用动**（`Gantt` 的 `tasks` / `links` 就是普通数组）：

```jsx
const [data, setData] = useState(null);

useEffect(() => {
  fetch("/api/work-orders")
    .then((r) => r.json())
    .then((rows) =>
      setData({
        tasks: rows.map((r) => ({
          id: r.id,
          text: r.name,              // 工单名称
          code: r.orderNo,           // 工单编号（自定义字段，网格列直接读）
          start: new Date(r.planStart),   // 必须是 Date 对象，不能是字符串
          end: new Date(r.planEnd),
          progress: r.progress,      // 0~100 的整数
          type: r.isGroup ? "summary" : "task",
          parent: r.parentId ?? 0,
        })),
        links: rows.flatMap(...),
      })
    );
}, []);

if (!data) return <div>加载中…</div>;
// 注意：tasks 要等数据到位再挂 Gantt，避免先用空数组挂载
return <Gantt tasks={data.tasks} links={data.links} ... />;
```

**字段映射要点（踩过的坑）**：

- `start` / `end` 必须是 **`Date` 对象**，接口返回的字符串要先 `new Date()`。
- `progress` 是 **0~100 的整数**，不是 0~1。（DHTMLX 那版是 0~1，迁移时容易搞错。）
- `type` 合法值只有 `"task" | "summary" | "milestone"`。
- `summary` 任务**不要**自己写 `start` / `end`，SVAR 会按子任务汇总；写了也会被覆盖。
- 业务字段（如 `code`）可以直接挂在 task 上 —— `ITask` 带 `[key: string]: any` 索引签名，
  这是官方支持的用法，网格列用 `id: "code"` 就能读到。
- `parent` 用 `0` 或不写表示顶层。

### 2. 持久化（拖拽落库）

`src/App.jsx` 的 `init` 回调里已经挂好 `update-task` 监听，把 `console.log` 换成接口调用：

```js
api.on("update-task", ({ id, task, inProgress }) => {
  if (inProgress) return;              // 拖动过程中会连续触发，只在结束时落库
  const t = api.getTask(id);
  fetch(`/api/work-orders/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ planStart: t.start, planEnd: t.end, progress: t.progress }),
  });
});
```

`inProgress` 的过滤是关键：不过滤的话拖一次会打十几个请求。
移动 / resize / 改进度都走这同一个事件，用 `t.start` / `t.end` / `t.progress` 区分改了什么。

其它可用事件（同样在 `init` 里 `api.on`）：`add-task` / `delete-task` / `add-link` / `delete-link` / `open-task`。
要拦截并阻止某个操作用 `api.intercept(...)`。

## 免费版 / PRO 版边界

**本项目用到的，全部是免费版能力**：多级 `scales` 与视图切换、`scales[].css` 与 `highlightTime` 回调、
树形层级与 summary 汇总、`progress` 与进度把手拖拽、任务条平移 / resize、依赖连线（`s2s`/`s2e`/`e2s`/`e2e`）、
`readonly`、Willow / WillowDark 主题、`scroll-chart` 等 API。

**确认是 PRO、本项目没用的**（官方 [pricing](https://svar.dev/react/gantt/pricing/) + 文档）：

- ❌ **vertical markers**（`markers` 属性）—— 文档原话 "available in PRO Edition only"。
  今天高亮因此改用 `scales[].css` + `highlightTime` 两个免费回调实现。
- ❌ 工作日历 / 自动排程 / 关键路径 / slack / baselines / rollups
- ❌ 资源负载图、任务分组、split tasks、WBS 编码
- ❌ undo/redo、link 的 `lag`
- ❌ MS Project 导入导出

> 注：`markers` 虽然文档标 PRO，但 MIT 包里实际带了 marker 的 JS/CSS，行为存疑。
> 本项目不依赖它，避免踩授权和行为的双重不确定性。

## 已知坑位（都已在代码里注释）

1. **CSS 必须手动引入**：`import "@svar-ui/react-gantt/all.css"`。官方 quickstart 页漏了这行，
   只有 styling 指南里有；不引入则完全没有样式。
2. **`scales` / `cellWidth` 不是响应式的**：只改 props 时间轴不会重算，必须用 `key` 重建组件。
3. **`format` 的字符串方言官方文档自相矛盾**（scales 页写 `%Y`，zoom 页写 date-fns 的 `MMMM yyyy`）。
   本项目一律用**函数**形式的 `format`，既绕开方言不确定性，又能直接输出中文刻度。
4. **`highlightTime` 的 class 会同时落到表头格和图表覆盖层**，覆盖层子元素只被塞了内联的
   `width` / `left`，`position` / `height` 要自己在 CSS 里补，否则 `height:0` 看不见。
   所以样式要限定 `.wx-gantt-holidays > .pg-today-column`，见 `styles/app.css`。
5. **`highlightTime` 只在日视图生效**（最细刻度是 day/hour 时才渲染）。周/月/年视图的今天高亮
   由 `scales[].css` 打在表头格上（语义是"本周/本月/本季度"）。
6. **`gridWidth` 要 >= 各列 `width` 之和**，否则 `flexgrow` 的列会被压扁到看不见。

## 已做的验证

- `npm run build` 通过。
- 浏览器实测（Chrome）：四视图切换均正确渲染；今天（2026-07-17）在日视图有竖线+底色，
  周/月/年视图分别高亮 `7/13–7/19` / `7月` / `Q3`；18 条工单 + 里程碑 + 依赖连线 + 层级汇总正常；
  首屏自动对准今天；进度填充按 `progress` 显示；干净加载无 console 报错。

**未完成的验证（需要手动过一遍）**：

- **拖拽的最终落库值没验证到**。实测拖动任务条时，任务条会跟随鼠标移动、父级 summary 条实时汇总，
  说明拖拽交互是通的；但自动化用的合成鼠标事件没能触发 SVAR 的"拖拽结束"提交，
  所以 `update-task` 回调打出的最终 start/end 没能实测到。
  建议手动拖一下任务条 / 两端 / 进度把手，看 console 是否打出 `[工单更新]`。
