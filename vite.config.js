import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
	// 部署到 GitHub Pages 的子路径（https://<user>.github.io/<repo>/）时，
	// 资源必须按该子路径编译。PAGES_BASE 由 CI 从 configure-pages 的 base_path 传入，
	// 本地开发不设这个变量，走默认的 "/"。
	base: process.env.PAGES_BASE || "/",
	plugins: [react()],
	server: { port: 5174, open: true },
});
