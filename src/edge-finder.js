/**
 * edge-finder.js — 跨文档关系发现引擎
 * 
 * 核心算法：
 * 1. 跨文件共现 — 同名概念出现在不同文档，建立 relate_to 边
 * 2. 相邻标题 — 同一文档中相邻标题建立 structural 边
 * 3. 共享关键词 — 两个概念共享相同关键词时推测语义关系
 * 4. 内容上下文 — 在段落中同现的概念推测因果
 */

const { classifyRelation } = require('./types');

/**
 * 从概念列表中推断边
 */
function findEdges(concepts, options = {}) {
  const {
    minConfidence = 0.3,
    maxEdges = 5000,
  } = options;

  const edges = [];
  const edgeSet = new Set(); // 去重

  function addEdge(source, target, relation, confidence, evidence) {
    if (source === target) return;
    // 统一 source < target（无向边）
    const key = [source, target].sort().join('|||') + '|||' + relation;
    if (edgeSet.has(key)) return;
    if (edges.length >= maxEdges) return;
    if (confidence < minConfidence) return;
    
    edgeSet.add(key);
    edges.push({
      source,
      target,
      relation,
      confidence: Math.round(confidence * 100) / 100,
      evidence,
    });
  }

  // ── 策略1: 同名概念跨文件共现 ──
  const nameToConcepts = {};
  for (const c of concepts) {
    const key = c.name.toLowerCase();
    if (!nameToConcepts[key]) nameToConcepts[key] = [];
    nameToConcepts[key].push(c);
  }

  for (const [_, occurrences] of Object.entries(nameToConcepts)) {
    if (occurrences.length < 2) continue;
    const files = [...new Set(occurrences.map(c => c.source))];
    if (files.length >= 2) {
      // 该概念出现在多个文件中 → 重要交叉引用点
      for (let i = 1; i < occurrences.length; i++) {
        addEdge(
          occurrences[0].name,
          occurrences[i].name,
          'same_topic',
          0.6,
          `出现在 ${files.length} 个文件中`
        );
      }
    }
  }

  // ── 策略2: 同文件内标题层级关系 ──
  const fileGroups = {};
  for (const c of concepts) {
    if (!fileGroups[c.source]) fileGroups[c.source] = [];
    fileGroups[c.source].push(c);
  }

  for (const [file, fileConcepts] of Object.entries(fileGroups)) {
    const headings = fileConcepts
      .filter(c => c.type?.startsWith('heading_'))
      .sort((a, b) => (a.line || 0) - (b.line || 0));

    for (let i = 0; i < headings.length; i++) {
      for (let j = i + 1; j < Math.min(i + 5, headings.length); j++) {
        const a = headings[i], b = headings[j];
        
        if (a.level === b.level) {
          // 同级标题 → 相关话题
          addEdge(a.name, b.name, 'relates_to', 0.5,
            `同级标题: ${file}#L${a.line} ↔ L${b.line}`);
        } else if (a.level < b.level) {
          // a 是父标题，b 是子标题
          addEdge(a.name, b.name, 'contains', 0.7,
            `标题层级: ${file}#L${a.line}(H${a.level}) → L${b.line}(H${b.level})`);
        }
      }
    }
  }

  // ── 策略3: 关键词共现 ──
  // 提取每个概念的关键词
  const conceptKeywords = {};
  for (const c of concepts) {
    const words = c.name
      .replace(/[，,\.。、；;：:！!？?()（）\[\]【】《》""''""'']/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 2)
      .map(w => w.toLowerCase());
    conceptKeywords[c.name] = new Set(words);
  }

  const conceptNames = [...new Set(concepts.map(c => c.name))];
  // 限制比较范围：只比较出现在同一文件的概念
  const conceptsByFile = {};
  for (const c of concepts) {
    if (!conceptsByFile[c.source]) conceptsByFile[c.source] = new Set();
    conceptsByFile[c.source].add(c.name);
  }

  for (const [_, names] of Object.entries(conceptsByFile)) {
    const nameList = [...names];
    for (let i = 0; i < nameList.length; i++) {
      for (let j = i + 1; j < nameList.length; j++) {
        const a = nameList[i], b = nameList[j];
        const kwA = conceptKeywords[a], kwB = conceptKeywords[b];
        if (!kwA || !kwB) continue;
        
        const shared = [...kwA].filter(w => kwB.has(w) && w.length > 2);
        const totalUnique = new Set([...kwA, ...kwB]).size;
        const jaccard = totalUnique > 0 ? shared.length / totalUnique : 0;

        if (jaccard > 0.4) {
          const relation = classifyRelation(a, b, shared.join(' '));
          addEdge(a, b, relation, 0.4 + jaccard * 0.3,
            `共享关键词: ${shared.slice(0, 3).join(', ')}`);
        } else if (shared.length >= 2) {
          addEdge(a, b, 'relates_to', 0.3 + shared.length * 0.05,
            `共享关键词: ${shared.slice(0, 3).join(', ')}`);
        }
      }
    }
  }

  // ── 策略4: 概念名称包含关系 ──
  for (let i = 0; i < conceptNames.length; i++) {
    for (let j = i + 1; j < conceptNames.length; j++) {
      const a = conceptNames[i].toLowerCase();
      const b = conceptNames[j].toLowerCase();
      if (a.length < 3 || b.length < 3) continue;
      
      if (a.includes(b) && a !== b) {
        addEdge(conceptNames[i], conceptNames[j], 'contains', 0.55,
          `名称包含: "${conceptNames[j]}" ⊆ "${conceptNames[i]}"`);
      } else if (b.includes(a) && a !== b) {
        addEdge(conceptNames[j], conceptNames[i], 'contains', 0.55,
          `名称包含: "${conceptNames[i]}" ⊆ "${conceptNames[j]}"`);
      }
    }
  }

  return edges;
}

module.exports = { findEdges };
