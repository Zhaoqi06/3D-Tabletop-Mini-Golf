# Atelier Nine — 3D 桌面迷你高尔夫 (3D Tabletop Mini-Golf)

一款基于 **Three.js + React + TypeScript** 打造的建筑模型风格 3D 桌面迷你高尔夫游戏。整套球场以胡桃木工作台、桦木底座、羊毛毡果岭、软木沙坑与拉丝黄铜机关呈现，包含 9 个独立设计的微缩景观球洞、真实的斜坡与动态机关物理、拉弓式蓄力瞄准以及一杆进洞（Hole-in-One）粒子烟花庆祝效果。

---

## 核心特色

- **建筑木艺与羊毛毡微缩美学**：100% 程序化生成的 PBR 材质（羊毛毡果岭纹理、桦木/胡桃木纹、软木沙坑、拉丝黄铜与酒窝高尔夫球），搭配工作室三点光与 `RoomEnvironment` 环境反射，零外部素材依赖。
- **9 个创意微缩球洞**：
  1. **The Drafting Plinth (Par 2)** — 经典热身球道与斜切桦木导流块
  2. **The Timber Bank (Par 2)** — 90° 直角球道与 45° 拉丝黄铜反弹板
  3. **The Overpass Ramp (Par 3)** — 双层立交坡道桥面与底部绕行通道
  4. **The Pendulum Gate (Par 3)** — 带轨道槽的往复滑动黄铜门机关
  5. **The Split Terrace (Par 3)** — 高低双路线选择与下沉软木沙坑
  6. **The Pinwheel Pavilion (Par 3)** — 标志性四叶旋转微缩风车亭
  7. **The Twin Pistons (Par 4)** — S 型画廊与反向交替滑动双活塞机关
  8. **The Cork Canyon (Par 4)** — 跨越软木沙坑峡谷的悬空木桥与回返坡道
  9. **The Grand Conservatory (Par 4)** — 上坡发射台、旋转黄铜转门与八角温室果岭
- **确定性 3D 子步物理引擎**：8 子步求解器支持斜坡重力、无穿墙反弹、动态机关速度传递、软木沙坑高阻力、出界自动罚杆复位与真实洞杯吸入判定。
- **拉弓式蓄力瞄准 + 自由环绕视角**：从球体向后拖拽即可瞄准并查看带反弹预测的 3D 虚线轨迹；拖拽桌面空白处可自由环绕观察地形坡度与机关节奏。
- **标准杆计分与本地纪录**：支持完整 9 洞巡回赛（9-Hole Round）与自由选洞（Free Hole Select），自动在浏览器 `localStorage` 保存单洞最佳杆数、一杆进洞（Ace）记录和 9 洞最佳总杆。
- **程序化 Web Audio 音效 & 粒子庆祝**：纯代码合成推杆击球声、木质护栏敲击、黄铜机关清脆回响、入洞叮当声及一杆进洞金色火花与彩带喷泉。

---

## 操作方式

| 操作 | 功能 |
| :--- | :--- |
| **按住球体向后拖拽并松开** | 瞄准方向与蓄力推杆（拖回球心或按 `Esc` / 右键可取消） |
| **拖拽桌面空白处 / 右键拖拽** | 自由环绕旋转 3D 桌面视角 |
| **鼠标滚轮 / 双指缩放** | 缩放观察细节 |
| `1` / `2` / `3` | 切换相机视角（球后瞄准 / 全景俯瞰 / 顶部平面图） |
| `Q` / `E` | 左右微调旋转视角 |
| `R` | 重置当前球洞 |
| `M` | 静音 / 开启音效 |
| `H` | 收起 / 展开底部控制栏 |
| `Esc` | 取消瞄准或打开暂停菜单 |

---

## 本地运行与构建

需要 **Node.js 20+**（推荐 Node 22）：

```bash
# 安装依赖
npm install

# 启动本地开发服务器 (默认端口 3000)
npm run dev

# 类型检查
npm run lint

# 构建生产静态文件 (输出到 dist/)
npm run build
```

---

## 通过 GitHub Pages 直接在线访问

本项目已内置 **GitHub Actions 自动部署配置**（`.github/workflows/deploy.yml`）并将 Vite 打包路径配置为相对路径（`base: './'`），推送代码后只需开启一次 Pages 即可直接访问：

1. 将本仓库代码推送到你的 GitHub 仓库（`main` 或 `master` 分支）。
2. 打开你的 GitHub 仓库页面，进入 **Settings** → 左侧栏 **Pages**。
3. 在 **Build and deployment → Source** 下拉菜单中选择 **GitHub Actions**。
4. 切换到仓库顶部的 **Actions** 标签页，等待 **Deploy to GitHub Pages** 工作流运行完成（约 1 分钟，或手动点击 **Run workflow** 立即触发）。
5. 部署完成后，页面顶部及 Settings → Pages 中会显示可直接访问的在线网址：
   ```
   https://<你的GitHub用户名>.github.io/<你的仓库名>/
   ```

---

## 技术栈

- **3D 渲染**：Three.js (`WebGLRenderer`, `RoomEnvironment`, `OrbitControls`, `InstancedMesh`)
- **前端框架**：React 19 + TypeScript + Tailwind CSS v4 + Vite 8
- **音频引擎**：原生 Web Audio API 程序化合成
- **图标库**：Lucide React
