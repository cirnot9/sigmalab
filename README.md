# SigmaLab · 六西格玛交互学习与中质协（CAQ）认证平台

SigmaLab 是一个面向中国质量协会（CAQ）**注册六西格玛绿带（GB）**与**注册六西格玛黑带（BB）**认证的系统化学习、统计仿真与全真机考训练平台。项目纯前端运行、离线优先，内置完整的 50 考点精读专著、7 个真实数理统计实验室、3 个制造业与服务业 DMAIC 实战沙盘以及 290 道中质协风格题库。

---

## 核心能力

| 模块 | 内容规模 | 核心特性 |
| :--- | :--- | :--- |
| **知识图谱（Learn）** | **50 个官方大纲考点**（10 章） | 对标中质协黑带（`id=314`）与绿带（`id=315`）官方考试大纲；50 考点全覆盖直观工程图解与交互可视化（含正态漂移、Kano、Box-Cox、功效曲线、DOE 交互、SPC 判异等）；支持全站 KaTeX 公式速查抽屉、单考点 Markdown 讲义导出与随堂真题检验 |
| **交互实验室（Labs）** | **7 个工程统计引擎** | 过程能力分析器（$C_p/C_{pk}/P_p/P_{pk}$ 与原始数据）、SPC 控制图（$\bar{X}\text{-}R$ 判稳 + 西电八大判异 + ARL）、假设检验与 $2^2$ DOE、单因子 ANOVA 与回归残差诊断、MSA 测量系统（Gage R&R / Kappa）、FMEA 与 6M 鱼骨图、精益计算箱（DPMO / RTY / OEE / 利特尔法则）；内置按需展开的数理公式块与考点直连 |
| **DMAIC 实战沙盘（Cases）** | **3 个完整项目 · 15 关口** | 锂电正极涂布面密度 $C_{pk}$ 跃升项目、制动阀体零缺陷与周期压缩 LSS 项目、三甲医院急诊 MRI 报告周转（TAT）服务六西格玛项目，全流程关口决策与实验室直连验证 |
| **CAQ 全真模考（Exam）** | **290 道题库** | 绿带 143 题、黑带 147 题；含 26 道 Minitab 输出表判读题与 56 道多选题；严格执行中质协分层随机组卷与“多选少选错选均 0 分”判分规则，内置机考计算器、KaTeX 核心公式速查与 $Z/t/\text{SPC}$ 速查表 |
| **错题与进度（Progress）** | **本地持久化 + JSON 备份** | 免登录即开即用，支持 DMAIC 五维能力雷达诊断、下一步提分建议、模考得分率趋势折线图、三态错题掌握度流转与学习进度一键导入导出；支持 `⌘K` 全局键盘检索与公式实时预览 |

---

## 中质协（CAQ）全真模考规则

| 认证级别 | 题库储备 | 每卷分层抽题 | 题型与分值配比 | 满分 / 及格线 | 考试时长 | 官方大纲依据 |
| :--- | :---: | :---: | :--- | :---: | :---: | :--- |
| **注册绿带（GB）** | 143 题 | **85 题** | 70 单选 × 1 分 + 15 多选 × 2 分 | **100 / 60** | 150 分钟 | CAQ 绿带考试大纲（`id=315`） |
| **注册黑带（BB）** | 147 题 | **100 题** | 80 单选 × 1 分 + 20 多选 × 2 分 | **120 / 80** | 180 分钟 | CAQ 黑带考试大纲（`id=314`） |

> 专项强化模式额外支持：**Minitab 读图专项（20 题/卷）**、**多选题专项（25 题/卷）**、**按章节专项练习**与**薄弱考点自适应抽题**。

---

## 核心数理模型示例

本平台所有统计计算均在 `src/engine/statistics.ts` 中基于精确概率分布实现（含正则化不完全 Beta 函数精确计算 Student-$t$ 与 $F$ 分布 $p$ 值），避免小样本下的 $Z$ 近似偏差。以下为核心公式速览，完整公式请查阅 [《六西格玛核心公式手册》](./docs/FORMULAS.md)。

### 1. 长期西格玛水平与 3.4 DPMO

$$
Z_{\text{LT}} = Z_{\text{ST}} - 1.5
$$

$$
\text{DPMO}_{6\sigma} = \bigl[1 - \Phi(4.5)\bigr] \times 10^6 \approx 3.4
$$

### 2. 短期过程能力指数（$C_p$ / $C_{pk}$）

$$
C_p = \frac{\text{USL} - \text{LSL}}{6\sigma_{\text{within}}}
$$

$$
C_{pk} = \min\!\left(\frac{\text{USL} - \mu}{3\sigma_{\text{within}}},\; \frac{\mu - \text{LSL}}{3\sigma_{\text{within}}}\right)
$$

### 3. 测量系统方差分解与可区分类别数（Gage R&R）

$$
\sigma_{\text{Total}}^2 = \sigma_{\text{Part}}^2 + \sigma_{\text{EV}}^2 + \sigma_{\text{AV}}^2
$$

$$
\text{ndc} = \left\lfloor 1.41 \times \frac{\sigma_{\text{Part}}}{\sigma_{\text{GRR}}} \right\rfloor
$$

### 4. 双样本 Welch $t$ 检验统计量

$$
t = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{\dfrac{s_1^2}{n_1} + \dfrac{s_2^2}{n_2}}}
$$

### 5. $\bar{X}\text{-}R$ 控制图控制限

$$
\text{UCL}_{\bar{X}} = \overline{\overline{X}} + A_2 \bar{R}
$$

$$
\text{LCL}_{\bar{X}} = \overline{\overline{X}} - A_2 \bar{R}
$$

$$
\hat{\sigma}_{\text{within}} = \frac{\bar{R}}{d_2}
$$

---

## 技术栈与项目结构

- **框架与构建**：React 19 + TypeScript + Vite 8 + Tailwind CSS v4
- **数学公式排版**：KaTeX（所有 50 个考点均配备独立标准公式块与编译期语法测试）
- **图标与测试**：Lucide React + Node.js 原生测试运行器（`node:test` + `tsx`）

```text
.
├── docs/
│   ├── FORMULAS.md               # 六西格玛核心公式参考手册（全标准 LaTeX 公式块）
│   └── SYLLABUS.md               # 中质协绿带/黑带 50 考点官方大纲映射表
├── public/
│   └── images/                   # 工业检测与统计曲面视觉资源
├── src/
│   ├── components/
│   │   ├── FormulaBlockList.tsx  # KaTeX 标准公式块、流程链渲染与全站公式速查抽屉
│   │   ├── CommandPalette.tsx    # ⌘K 全局键盘检索（含 KaTeX 实时公式预览）
│   │   ├── HomeWorkspace.tsx     # 总览页与交互式 1.5σ 漂移模拟器
│   │   ├── LearnWorkspace.tsx    # 50 考点精读专著、讲义导出与随堂真题检验
│   │   ├── LabWorkspace.tsx      # 7 大交互式统计与精益实验室（含公式联动）
│   │   ├── CaseSandboxWorkspace.tsx # 3 大制造业与服务业 DMAIC 实战沙盘（15 关口）
│   │   ├── ExamWorkspace.tsx     # CAQ 全真机考系统与内置统计/公式工具箱
│   │   └── ProgressWorkspace.tsx # DMAIC 雷达、提分建议、成绩趋势与错题本
│   ├── data/
│   │   ├── syllabus*.ts          # 10 章 50 考点定义与官方 caqRef 锚点
│   │   ├── formulaBlocks.ts      # 全部 50 考点标准 LaTeX 公式块目录
│   │   ├── deepDive*.ts          # 全部 50 考点出版级精读专著
│   │   ├── questions*.ts         # 290 道中质协绿带/黑带及 Minitab 读表题库
│   │   ├── capstoneCases.ts      # 3 个制造业与服务业 DMAIC 实战项目数据
│   │   └── labPresets.ts         # 实验室预设工程工况
│   ├── engine/
│   │   ├── statistics.ts         # 纯函数统计计算引擎（零 UI 耦合）
│   │   ├── statistics.test.ts    # 统计精度与边界鲁棒性单元测试
│   │   ├── learning.ts           # 分层抽题、严格判分、雷达计算与错题状态机
│   │   └── learning.test.ts      # 50 考点 / 290 题库 / KaTeX 公式语法全量单测
│   └── store/
│       └── LearnerContext.tsx    # 本地存储持久化与全局学习状态管理
└── package.json
```

---

## 快速开始

### 环境要求

- Node.js >= 20
- npm >= 10

### 本地运行

```bash
# 1. 安装依赖
npm install

# 2. 启动开发服务器（默认监听 http://localhost:3000）
npm run dev
```

### 测试与构建

```bash
# 运行全部核心算法、题库不变量与 KaTeX 公式语法单元测试
npx tsx --test src/engine/statistics.test.ts src/engine/learning.test.ts

# TypeScript 静态类型检查
npm run lint

# 生产环境打包
npm run build
```

---

## 延伸文档

- [六西格玛核心公式手册（标准公式块版）](./docs/FORMULAS.md) — 覆盖全部 10 章数理公式、变量说明与中质协高频陷阱
- [中质协（CAQ）绿带与黑带官方大纲映射表](./docs/SYLLABUS.md) — 50 个考点逐项对应官方大纲条目、教材章节与认知层级
