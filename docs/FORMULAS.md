# 六西格玛核心公式参考手册（中质协绿带 / 黑带）

本文档汇总 SigmaLab 覆盖中质协（CAQ）绿带与黑带考试大纲的全部核心数理公式。每条公式均采用独立标准 LaTeX 公式块排版，并附带变量定义与考试判据，便于系统复习与快速检索。

---

## 第 1 章 · 六西格玛管理概论

### 1.1 过程响应模型

$$
Y = f(X_1, X_2, \dots, X_k) + \varepsilon
$$

- $Y$：关键质量输出特性（CTQ）
- $X_1, \dots, X_k$：关键输入因子
- $\varepsilon$：随机噪声误差

### 1.2 长期与短期西格玛水平换算（1.5σ 漂移假设）

$$
Z_{\text{LT}} = Z_{\text{ST}} - 1.5
$$

### 1.3 6σ 长期百万机会缺陷数（3.4 DPMO）

$$
\text{DPMO}_{6\sigma} = \bigl[1 - \Phi(4.5)\bigr] \times 10^6 \approx 3.4
$$

> 3.4 DPMO 对应单侧 $Z_{\text{LT}} = 4.5$ 的尾部概率（长期良率 $99.99966\%$），而非无漂移的 $6\sigma$（$0.002$ DPMO）。

---

## 第 2 章 · 过程管理与绩效度量

### 2.1 单位缺陷数（DPU）

$$
\text{DPU} = \frac{D}{U}
$$

- $D$：总缺陷数；$U$：检验总单位数

### 2.2 单位机会缺陷数（DPO）

$$
\text{DPO} = \frac{D}{U \times O}
$$

- $O$：单个产品或服务单元中的缺陷机会数

### 2.3 百万机会缺陷数（DPMO）

$$
\text{DPMO} = \text{DPO} \times 10^6
$$

### 2.4 单工序首次通过率（FTY）

$$
\text{FTY}_i = \frac{\text{投入数} - \text{报废数} - \text{返工数}}{\text{投入数}}
$$

### 2.5 流通合格率（RTY）及泊松近似

$$
\text{RTY} = \prod_{i=1}^{m} \text{FTY}_i \approx e^{-\text{DPU}_{\text{total}}}
$$

### 2.6 总质量成本（COQ）

$$
\text{COQ} = C_{\text{预防}} + C_{\text{鉴定}} + C_{\text{内部故障}} + C_{\text{外部故障}}
$$

### 2.7 净现值（NPV）与投资回报率（ROI）

$$
\text{NPV} = \sum_{t=1}^{n} \frac{\text{CF}_t}{(1 + r)^t} - I_0
$$

$$
\text{ROI} = \frac{\text{项目净收益}}{\text{总投入成本}} \times 100\%
$$

---

## 第 3–4 章 · 项目管理与界定阶段（Define）

### 3.1 Beckhard-Harris 变革方程

$$
D \times V \times F > R
$$

- $D$：对现状的不满；$V$：清晰愿景；$F$：可行第一步；$R$：变革阻力

### 3.2 PERT 三点估计期望工期

$$
T_e = \frac{T_o + 4 T_m + T_p}{6}
$$

### 3.3 PERT 活动工期方差

$$
\sigma^2 = \left(\frac{T_p - T_o}{6}\right)^2
$$

- $T_o$：乐观时间；$T_m$：最可能时间；$T_p$：悲观时间

### 3.4 过程周期效率（PCE）

$$
\text{PCE} = \frac{\text{增值时间 (VA)}}{\text{总前置期 (Lead Time)}} \times 100\%
$$

---

## 第 5 章 · 测量阶段（Measure）

### 5.1 中心极限定理（CLT）与标准误

$$
\bar{X} \sim N\!\left(\mu,\, \frac{\sigma^2}{n}\right)
$$

$$
\text{SE} = \frac{\sigma}{\sqrt{n}}
$$

### 5.2 二项分布与泊松分布

$$
\begin{aligned}
E(X_{\text{Bin}}) &= np \\[4pt]
\text{Var}(X_{\text{Bin}}) &= np(1 - p)
\end{aligned}
$$

$$
\begin{aligned}
E(X_{\text{Pois}}) &= \lambda \\[4pt]
\text{Var}(X_{\text{Pois}}) &= \lambda
\end{aligned}
$$

### 5.3 计量型 MSA（Gage R&R · ANOVA 方差分解）

$$
\sigma_{\text{Total}}^2 = \sigma_{\text{Part}}^2 + \sigma_{\text{GRR}}^2
$$

$$
\sigma_{\text{GRR}}^2 = \sigma_{\text{EV}}^2 + \sigma_{\text{AV}}^2
$$

$$
\%\text{GRR}(\text{SV}) = \frac{\sigma_{\text{GRR}}}{\sigma_{\text{Total}}} \times 100\%
$$

$$
\text{ndc} = \left\lfloor 1.41 \times \frac{\sigma_{\text{Part}}}{\sigma_{\text{GRR}}} \right\rfloor
$$

> 判据：$\%\text{GRR} < 10\%$ 优秀，$10\%\text{–}30\%$ 边际有条件接受，$> 30\%$ 不可接受；可区分类别数要求 $\text{ndc} \ge 5$。

### 5.4 计数型 MSA（Cohen’s Kappa）

$$
\kappa = \frac{P_o - P_e}{1 - P_e}
$$

- $P_o$：观测一致率；$P_e$：随机期望一致率（一般要求 $\kappa \ge 0.75$）

### 5.5 测量偏倚与分辨率十进位法则

$$
\text{Bias} = \bar{x} - \mu_{\text{ref}}
$$

$$
\text{量具最小刻度} \le \frac{\text{USL} - \text{LSL}}{10}
$$

### 5.6 短期与长期过程能力指数（$C_p / C_{pk} / P_p / P_{pk}$）

$$
C_p = \frac{\text{USL} - \text{LSL}}{6\sigma_{\text{within}}}
$$

$$
C_{pk} = \min\!\left(\frac{\text{USL} - \mu}{3\sigma_{\text{within}}},\; \frac{\mu - \text{LSL}}{3\sigma_{\text{within}}}\right)
$$

$$
P_p = \frac{\text{USL} - \text{LSL}}{6\sigma_{\text{overall}}}
$$

$$
P_{pk} = \min\!\left(\frac{\text{USL} - \mu}{3\sigma_{\text{overall}}},\; \frac{\mu - \text{LSL}}{3\sigma_{\text{overall}}}\right)
$$

### 5.7 非正态过程能力（Box-Cox 变换与分位数法）

$$
Y^{(\lambda)} =
\begin{cases}
\dfrac{Y^{\lambda} - 1}{\lambda}, & \lambda \neq 0 \\[8pt]
\ln(Y), & \lambda = 0
\end{cases}
$$

$$
P_{pk} = \min\!\left(\frac{\text{USL} - X_{0.5}}{X_{0.99865} - X_{0.5}},\; \frac{X_{0.5} - \text{LSL}}{X_{0.5} - X_{0.00135}}\right)
$$

### 5.8 SERVQUAL 服务质量得分与顾客满意度指数（CSI）

$$
\text{SQ}_i = P_i - E_i
$$

$$
\text{CSI} = \frac{\sum_{i=1}^{k} w_i s_i}{\sum_{i=1}^{k} w_i}
$$

---

## 第 6 章 · 分析阶段（Analyze）

### 6.1 FMEA 风险优先数（RPN）

$$
\text{RPN} = S \times O \times D
$$

> 严酷度 $S \ge 9$ 的安全或法规高风险失效模式，无论 RPN 绝对值高低，均强制优先处置。

### 6.2 四分位距（IQR）与箱线图异常值围栏

$$
\text{IQR} = Q_3 - Q_1
$$

$$
\text{正常围栏} = \bigl[Q_1 - 1.5\,\text{IQR},\; Q_3 + 1.5\,\text{IQR}\bigr]
$$

### 6.3 双样本 Welch $t$ 检验统计量

$$
t = \frac{\bar{X}_1 - \bar{X}_2}{\sqrt{\dfrac{s_1^2}{n_1} + \dfrac{s_2^2}{n_2}}}
$$

### 6.4 置信区间（CI）与预测区间（PI）

$$
\text{CI}_{\mu} = \bar{x} \pm t_{\alpha/2,\, n-1} \cdot \frac{s}{\sqrt{n}}
$$

$$
\text{PI}_{y} = \hat{y} \pm t_{\alpha/2,\, \text{df}} \cdot s \sqrt{1 + \frac{1}{n} + \dots}
$$

### 6.5 样本量估算（均值检验与比率估计）

单样本双侧均值检验：

$$
n = \left(\frac{(Z_{\alpha/2} + Z_{\beta})\,\sigma}{\delta}\right)^2
$$

双样本每组均值检验：

$$
n_{\text{per group}} = 2 \left(\frac{(Z_{\alpha/2} + Z_{\beta})\,\sigma}{\delta}\right)^2
$$

比率估计（误差限 $E$，未知 $p$ 时取 $p = 0.5$）：

$$
n = \left(\frac{Z_{\alpha/2}}{E}\right)^2 p(1 - p)
$$

### 6.6 单因子方差分析（One-Way ANOVA）

$$
\text{SS}_{\text{Total}} = \text{SS}_{\text{Factor}} + \text{SS}_{\text{Error}}
$$

$$
\text{MS} = \frac{\text{SS}}{\text{df}}
$$

$$
F = \frac{\text{MS}_{\text{Factor}}}{\text{MS}_{\text{Error}}}
$$

### 6.7 卡方拟合优度检验与列联表独立性检验

拟合优度检验（$\text{df} = k - 1 - m$）：

$$
\chi^2 = \sum_{i=1}^{k} \frac{(O_i - E_i)^2}{E_i}
$$

列联表独立性检验（$\text{df} = (r - 1)(c - 1)$）：

$$
\chi^2 = \sum_{i=1}^{r}\sum_{j=1}^{c} \frac{(O_{ij} - E_{ij})^2}{E_{ij}}
$$

$$
E_{ij} = \frac{\text{第 } i \text{ 行合计} \times \text{第 } j \text{ 列合计}}{N}
$$

### 6.8 线性回归决定系数、VIF 与 Logistic 回归

$$
R^2 = \frac{\text{SS}_{\text{Reg}}}{\text{SS}_{\text{Total}}}
$$

$$
\text{VIF}_j = \frac{1}{1 - R_j^2}
$$

$$
\ln\!\left(\frac{p}{1 - p}\right) = \beta_0 + \beta_1 X_1 + \dots + \beta_k X_k
$$

### 6.9 产线平衡率（LOB）与标准工时

$$
\text{LOB} = \frac{\sum_{i=1}^{N} \text{CT}_i}{N \times \text{CT}_{\max}} \times 100\%
$$

$$
N_{\min} = \left\lceil \frac{\sum \text{CT}_i}{\text{Takt Time}} \right\rceil
$$

$$
\text{标准工时} = \bar{T}_{\text{观测}} \times \text{评比系数} \times (1 + \text{宽放率})
$$

---

## 第 7 章 · 改进阶段（Improve）

### 7.1 加权决策矩阵得分

$$
S_j = \sum_{i=1}^{m} w_i \cdot r_{ij}
$$

### 7.2 混料设计（Mixture Design）比例约束

$$
\sum_{i=1}^{q} x_i = 1 \qquad (0 \le x_i \le 1)
$$

### 7.3 $2^k$ 析因设计主效应与交互效应

$$
E_A = \bar{Y}_{A+} - \bar{Y}_{A-}
$$

$$
E_{AB} = \frac{(Y_{++} - Y_{-+}) - (Y_{+-} - Y_{--})}{2}
$$

### 7.4 响应曲面二阶模型（RSM）与 CCD 星臂长度

$$
Y = \beta_0 + \sum_{i=1}^{k} \beta_i X_i + \sum_{i=1}^{k} \beta_{ii} X_i^2 + \sum_{i<j} \beta_{ij} X_i X_j + \varepsilon
$$

$$
\alpha = \left(2^k\right)^{1/4}
$$

---

## 第 8 章 · 控制阶段（Control）

### 8.1 平均运行链长（ARL）

$$
\text{ARL}_0 = \frac{1}{\alpha} \approx \frac{1}{0.0027} \approx 370
$$

$$
\text{ARL}_1 = \frac{1}{1 - \beta}
$$

### 8.2 $\bar{X}\text{-}R$ 控制图控制限与组内标准差估计

$$
\text{UCL}_{\bar{X}} = \overline{\overline{X}} + A_2 \bar{R}
$$

$$
\text{LCL}_{\bar{X}} = \overline{\overline{X}} - A_2 \bar{R}
$$

$$
\begin{aligned}
\text{UCL}_{R} &= D_4 \bar{R} \\[4pt]
\text{LCL}_{R} &= D_3 \bar{R}
\end{aligned}
$$

$$
\hat{\sigma}_{\text{within}} = \frac{\bar{R}}{d_2}
$$

### 8.3 计数型控制图（$p$ 图与 $u$ 图）

$$
\text{UCL/LCL}_p = \bar{p} \pm 3\sqrt{\frac{\bar{p}(1 - \bar{p})}{n_i}}
$$

$$
\text{UCL/LCL}_u = \bar{u} \pm 3\sqrt{\frac{\bar{u}}{n_i}}
$$

### 8.4 指数加权移动平均控制图（EWMA）

$$
z_t = \lambda x_t + (1 - \lambda) z_{t-1}
$$

### 8.5 小批量 SPC（DNOM 与标准化 $Z\text{-MR}$）

$$
y_i = x_i - T_j
$$

$$
Z_i = \frac{x_i - \mu_j}{\sigma_j}
$$

---

## 第 9 章 · 六西格玛设计（DFSS）

### 9.1 质量屋工程技术重要度（QFD）

$$
W_j = \sum_{i=1}^{m} \bigl(I_i \times R_{ij}\bigr)
$$

### 9.2 田口望目二次质量损失函数

$$
L(y) = k (y - T)^2
$$

### 9.3 统计公差叠加（RSS 均方根法）

$$
\sigma_{\text{total}} = \sqrt{\sum_{i=1}^{n} \sigma_i^2}
$$

### 9.4 串联与并联系统可靠度

$$
R_s = \prod_{i=1}^{n} R_i
$$

$$
R_p = 1 - \prod_{i=1}^{n} (1 - R_i)
$$

---

## 第 10 章 · 精益企业与高级工具

### 10.1 客户节拍时间（Takt Time）

$$
\text{Takt Time} = \frac{\text{每日净可用生产时间}}{\text{每日客户需求量}}
$$

### 10.2 利特尔法则（Little’s Law）

$$
\text{Lead Time} = \frac{\text{WIP}}{\text{Throughput}}
$$

### 10.3 设备综合效率（OEE）

$$
\text{OEE} = A \times P \times Q
$$

- $A$：时间开动率；$P$：性能开动率；$Q$：合格品率

### 10.4 拉动看板张数

$$
K = \left\lceil \frac{D \times L \times (1 + \alpha)}{C} \right\rceil
$$

- $D$：日均需求量；$L$：补货提前期；$\alpha$：安全系数；$C$：单箱容量
