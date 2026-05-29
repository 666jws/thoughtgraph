/**
 * types.js — 关系类型分类体系
 * 
 * thoughtgraph 的核心价值：不只知道"A和B有关"，还知道是"什么关系"。
 * 
 * 关系分为三类：
 *   causal    — 因果/逻辑链：A导致/驱动/实现/反驳B
 *   structural — 结构/从属：A包含/属于/依赖B  
 *   semantic  — 语义/对比：A类似/对比/引用B
 * 
 * 这个分类体系是从贾维斯 KG 的 152 种关系中提炼的 37 种通用类型，
 * 去除了贾维斯专属概念（如 turbine_link, 蒸馏对象 等）。
 */

const RELATION_TYPES = {

  // ── 因果链：A→B 有方向性的因果/逻辑关系 ──
  causal: {
    drives: {
      label: '驱动',
      description: 'A 是 B 的驱动力或核心推动因素',
      inverse: 'driven_by',
      examples: ['GPU算力 → 大模型训练', '用户需求 → 产品迭代'],
    },
    enables: {
      label: '使能',
      description: 'A 是 B 的前提条件或使能因素',
      inverse: 'enabled_by',
      examples: ['API设计 → 生态建设', '开源 → 社区贡献'],
    },
    leads_to: {
      label: '导致',
      description: 'A 直接或间接导致 B 的发生',
      inverse: 'caused_by',
      examples: ['技术债积累 → 系统故障', '政策变化 → 市场波动'],
    },
    implements: {
      label: '实现',
      description: 'A 是 B 的具体实现或工程方案',
      inverse: 'implemented_by',
      examples: ['Rust → 内存安全', 'Transformer → 注意力机制'],
    },
    contradicts: {
      label: '矛盾',
      description: 'A 与 B 存在逻辑矛盾或观点冲突',
      inverse: 'contradicted_by',
      examples: ['静态类型 → 动态类型', '集中式 → 去中心化'],
    },
    prevents: {
      label: '防止',
      description: 'A 防止或减轻 B 的发生',
      inverse: 'prevented_by',
      examples: ['类型系统 → 运行时错误', '冗余设计 → 单点故障'],
    },
    requires: {
      label: '依赖',
      description: 'A 必须依赖 B 才能工作',
      inverse: 'required_by',
      examples: ['React → JavaScript', 'Docker → Linux内核'],
    },
    improves: {
      label: '改进',
      description: 'A 显著提升 B 的质量/性能/效率',
      inverse: 'improved_by',
      examples: ['索引 → 查询速度', '缓存 → 响应时间'],
    },
    replaces: {
      label: '替代',
      description: 'A 正在或可能替代 B',
      inverse: 'replaced_by',
      examples: ['WebAssembly → JavaScript(部分场景)', 'SSD → HDD'],
    },
    inspires: {
      label: '启发',
      description: 'A 的设计或思想启发了 B',
      inverse: 'inspired_by',
      examples: ['生物神经网络 → 人工神经网络', 'LISP → 函数式编程语言'],
    },
    challenges: {
      label: '挑战',
      description: 'A 对 B 构成竞争或挑战',
      inverse: 'challenged_by',
      examples: ['开源模型 → 闭源模型', '边缘计算 → 云计算'],
    },
    proves: {
      label: '证明',
      description: 'A 通过实验或逻辑证明了 B',
      inverse: 'proved_by',
      examples: ['CAP定理 → 分布式系统取舍', '图灵停机问题 → 程序分析极限'],
    },
  },

  // ── 结构关系：A和B的组织/包含/位置关系 ──
  structural: {
    contains: {
      label: '包含',
      description: 'A 包含 B 作为子组件或子概念',
      inverse: 'contained_by',
      examples: ['操作系统 → 文件系统', '机器学习 → 深度学习'],
    },
    part_of: {
      label: '属于',
      description: 'A 是 B 的组成部分',
      inverse: 'has_part',
      examples: ['注意力层 → Transformer', '索引 → 数据库'],
    },
    depends_on: {
      label: '依赖',
      description: 'A 在结构上依赖 B（非因果依赖）',
      inverse: 'supports',
      examples: ['微服务 → 服务发现', '前端 → 后端API'],
    },
    instance_of: {
      label: '实例',
      description: 'A 是 B 的一个具体实例',
      inverse: 'has_instance',
      examples: ['GPT-4 → 大语言模型', 'Linux → 操作系统'],
    },
    layer_of: {
      label: '层级',
      description: 'A 是 B 架构中的某一层',
      inverse: 'has_layer',
      examples: ['TCP → 网络协议栈', '推理层 → AI系统'],
    },
    variant_of: {
      label: '变体',
      description: 'A 是 B 的一个变体或分支',
      inverse: 'has_variant',
      examples: ['Vim → Vi', 'TypeScript → JavaScript'],
    },
  },

  // ── 语义关系：A和B的概念/含义/相似关系 ──
  semantic: {
    relates_to: {
      label: '相关',
      description: 'A 与 B 存在一般性关联',
      inverse: 'related_from',
      examples: ['微服务 → DevOps', '敏捷开发 → CI/CD'],
    },
    similar_to: {
      label: '类似',
      description: 'A 与 B 在概念或方法上高度相似',
      inverse: 'similar_from',
      examples: ['React → Vue', 'REST → GraphQL(对比场景)'],
    },
    contrasts_with: {
      label: '对比',
      description: 'A 与 B 形成有意义的对比',
      inverse: 'contrasted_by',
      examples: ['SQL → NoSQL', '同步 → 异步'],
    },
    extends: {
      label: '扩展',
      description: 'A 在 B 的基础上扩展或增强',
      inverse: 'extended_by',
      examples: ['TypeScript → JavaScript', 'Kubernetes → Docker'],
    },
    cites: {
      label: '引用',
      description: 'A 引用了 B 的内容或观点',
      inverse: 'cited_by',
      examples: ['论文A → 论文B', '博客 → 学术文献'],
    },
    exemplifies: {
      label: '例证',
      description: 'A 是说明 B 的具体例子',
      inverse: 'exemplified_by',
      examples: ['Netflix → 微服务案例', 'Google → OKR案例'],
    },
    compares: {
      label: '比较',
      description: 'A 和 B 在同一维度上被比较',
      inverse: 'compared_with',
      examples: ['Python vs Go → 性能对比', '自建 vs 采购 → 成本对比'],
    },
    same_topic: {
      label: '同主题',
      description: 'A 和 B 讨论同一主题但角度不同',
      inverse: 'same_topic_as',
      examples: ['两篇文章都讨论AI安全 → 不同角度'],
    },
    prerequisite_for: {
      label: '先修',
      description: '理解A是理解B的前提',
      inverse: 'builds_on',
      examples: ['线性代数 → 机器学习', '数据结构 → 算法设计'],
    },
    tradeoff_with: {
      label: '权衡',
      description: 'A 与 B 之间存在权衡取舍',
      inverse: 'tradeoff_with',
      examples: ['性能 → 可维护性', '一致性 → 可用性'],
    },
  },
};

// 根据上下文自动选择关系类型（规则引擎，不依赖LLM）
function classifyRelation(sourceConcept, targetConcept, context = '') {
  const text = (sourceConcept + ' ' + targetConcept + ' ' + context).toLowerCase();
  
  const rules = [
    // 因果链
    { pattern: /创新|突破|推动|驱动|引领|加速/g, type: 'drives' },
    { pattern: /实现|落地|工程化|编码|开发|构建|搭建/g, type: 'implements' },
    { pattern: /矛盾|冲突|相反|对立|悖论|反驳|推翻/g, type: 'contradicts' },
    { pattern: /前提|条件|依赖|需要|必需|必须.*才能/g, type: 'requires' },
    { pattern: /改进|优化|提升|加速|增强|提高/g, type: 'improves' },
    { pattern: /替代|取代|淘汰|替换|换掉/g, type: 'replaces' },
    { pattern: /启发|灵感|参考|借鉴|模仿/g, type: 'inspires' },
    { pattern: /竞争|挑战|威胁|挤压|蚕食/g, type: 'challenges' },
    { pattern: /证明|验证|证实|确认|实验.*表明/g, type: 'proves' },
    { pattern: /防止|避免|阻止|杜绝|预防/g, type: 'prevents' },
    { pattern: /导致|引起|造成|引发|带来/g, type: 'leads_to' },
    { pattern: /使得|让|使|能让|帮助.*实现/g, type: 'enables' },
    
    // 结构
    { pattern: /包含|包括|组成|构成|分为|划分为/g, type: 'contains' },
    { pattern: /属于|归属|隶属|一部分|成员/g, type: 'part_of' },
    { pattern: /层次|层级|层|上层|下层|底层|顶层/g, type: 'layer_of' },
    { pattern: /变体|变种|版本|分支|fork|派生/g, type: 'variant_of' },
    
    // 语义
    { pattern: /比较|对比|vs\.?|versus|区别|差异/g, type: 'compares' },
    { pattern: /类似|相似|像|如同|好比|相同/g, type: 'similar_to' },
    { pattern: /扩展|延伸|拓展|enhance|增强版/g, type: 'extends' },
    { pattern: /例子|案例|举例|例如|比如|实例/g, type: 'exemplifies' },
    { pattern: /引用|参见|参考|详见|refer/g, type: 'cites' },
    { pattern: /权衡|取舍|trade.?off|矛盾.*统一/g, type: 'tradeoff_with' },
    { pattern: /基础|前置|先修|入门|预备/g, type: 'prerequisite_for' },
  ];

  for (const rule of rules) {
    if (rule.pattern.test(text)) {
      return rule.type;
    }
  }

  return 'relates_to'; // 默认兜底
}

// 获取所有关系类型（供 CLI 展示）
function listTypes() {
  const all = {};
  for (const [category, types] of Object.entries(RELATION_TYPES)) {
    all[category] = Object.keys(types).map(key => ({
      id: key,
      label: types[key].label,
      description: types[key].description,
    }));
  }
  return all;
}

module.exports = { RELATION_TYPES, classifyRelation, listTypes };
