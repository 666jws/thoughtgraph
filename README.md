# ThoughtGraph

> 从你的 markdown 笔记中自动发现跨文档关系。不是"记东西"，是"发现联系"。

```
$ thoughtgraph scan ./my-notes

🔍 扫描: ./my-notes
   找到 47 个 markdown 文件
   提取 312 个概念
   发现 89 条关系

📊 关系类型分布:
   contains             23 ██████████████████████
   relates_to           18 ██████████████████
   drives               8 ████████
   contradicts          6 ██████
   depends_on           5 █████
   implements           4 ████
   tradeoff_with        3 ███
   ...
```

---

## 为什么需要这个

你写了大量笔记——Obsidian、Logseq、纯 markdown 文件夹。你知道笔记 A 和笔记 B 有关，但有什么关？是 A **驱动**了 B？A **反驳**了 B？还是 A **实现**了 B？

ThoughtGraph 做的事：
- 读你所有 markdown 文件
- 提取其中的概念（标题、标签、粗体关键词）
- 发现跨文件、跨主题的关系
- 给每条关系打类型标签——不只是"有关"，是"是什么关系"

---

## 安装

```bash
npm install -g thoughtgraph
```

## 10秒体验

```bash
# 1. 扫描你的笔记
thoughtgraph scan ./my-notes

# 2. 生成可视化图（可直接贴到 README）
thoughtgraph export --format mermaid > graph.md

# 3. 生成分析报告
thoughtgraph export --format md > report.md
```

---

## 37种关系类型

ThoughtGraph 不只是画连接线——它给每条边打类型标签。

### 因果链（12种）

| 类型 | 含义 | 示例 |
|------|------|------|
| `drives` | A 驱动 B | GPU算力 → 大模型训练 |
| `enables` | A 使能 B | API设计 → 生态建设 |
| `leads_to` | A 导致 B | 技术债 → 系统故障 |
| `implements` | A 实现 B | Transformer → 注意力机制 |
| `contradicts` | A 矛盾 B | 一致性 → 可用性(CAP) |
| `prevents` | A 防止 B | 类型系统 → 运行时错误 |
| `requires` | A 依赖 B | React → JavaScript |
| `improves` | A 改进 B | 索引 → 查询速度 |
| `replaces` | A 替代 B | SSD → HDD |
| `inspires` | A 启发 B | 生物网络 → 人工网络 |
| `challenges` | A 挑战 B | 开源模型 → 闭源模型 |
| `proves` | A 证明 B | CAP定理 → 分布式取舍 |

### 结构关系（6种）

`contains`, `part_of`, `depends_on`, `instance_of`, `layer_of`, `variant_of`

### 语义关系（19种）

`relates_to`, `similar_to`, `contrasts_with`, `extends`, `cites`, `exemplifies`, `compares`, `same_topic`, `prerequisite_for`, `tradeoff_with`...

---

## 输出格式

| 格式 | 用途 |
|------|------|
| JSON | 程序处理、导入其他工具 |
| Mermaid | 嵌入 README/文档 |
| Markdown | 可读报告 |

---

## 与 Obsidian Graph / Roam 的区别

| | Obsidian | Roam | ThoughtGraph |
|---|----------|------|-------------|
| 边有类型 | ❌ 全是"链接" | ❌ 手动标注 | ✅ 37种自动推断 |
| 跨文件发现 | ✅ | ✅ | ✅ |
| 因果推断 | ❌ | ❌ | ✅ 规则+LLM |
| 不依赖特定工具 | ❌ | ❌ | ✅ 纯 CLI |

---

## 技术原理

```mermaid
graph LR
  A[Markdown文件夹] --> B[Scanner: 提取概念]
  B --> C[EdgeFinder: 发现候选边]
  C --> D[规则引擎: 标题层级/关键词/共现]
  C --> E[LLM增强: 语义推断 可选]
  D --> F[Exporter: JSON/Mermaid/MD]
  E --> F
```

1. **扫描器** — 从 markdown 提取标题、标签、粗体、链接、frontmatter
2. **边发现器** — 四种策略：跨文件共现、标题层级、关键词 Jaccard、名称包含
3. **关系分类器** — 规则引擎（关键词匹配）+ LLM 辅助（语义推理）
4. **导出器** — JSON（程序消费）、Mermaid（可视化）、Markdown（可读报告）

---

## 路线图

- [x] 核心 CLI（scan / export / types）
- [x] 规则引擎：37种关系类型的规则分类
- [x] LLM 增强：语义推理关系类型
- [ ] 增量更新（只扫描改动的文件）
- [ ] 交互式探索（TUI）
- [ ] Obsidian 插件

---

MIT License

## v0.2.0 — 外部知识增强 (2026-06-06)

### 新增：外部搜索增强

thoughtgraph 现在可以自动调用外部搜索来增强知识图谱节点：

```bash
# 自动搜索补全稀疏节点
thoughtgraph enrich --search

# 指定搜索引擎
thoughtgraph enrich --engine zhihu    # 知乎API（中文高质量问答）
thoughtgraph enrich --engine hn       # HackerNews（科技前沿）
thoughtgraph enrich --engine github   # GitHub开源生态
```

### 上游依赖

本能力依赖统一模型路由器（curiosity-engine v2.91+）：
- 6条搜索渠道：知乎API / HN API / GitHub API / Bing / 搜狗 / arXiv
- 认知负荷感知：高负载时自动延后搜索请求
- 子agent编排：复杂增强任务fork独立子进程

### 实时KG连接

thoughtgraph 现在可以连接到 live KG 系统实时验证关系：

```bash
thoughtgraph verify --against-live-kg
```
