/**
 * exporter.js — 多格式导出器
 * 
 * 支持格式：
 *   json    — 标准 nodes.json + edges.json
 *   mermaid — Mermaid graph 语法（可直接嵌入 README）
 *   md      — Markdown 表格
 */

const fs = require('fs');
const path = require('path');

function exportJSON(concepts, edges, outputDir) {
  const nodes = concepts.map(c => ({
    id: c.name,
    type: c.type,
    source: c.source,
    line: c.line,
  }));

  const nodesFile = path.join(outputDir, 'thoughtgraph-nodes.json');
  const edgesFile = path.join(outputDir, 'thoughtgraph-edges.json');

  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(nodesFile, JSON.stringify(nodes, null, 2));
  fs.writeFileSync(edgesFile, JSON.stringify(edges, null, 2));

  return {
    nodesFile,
    edgesFile,
    nodeCount: nodes.length,
    edgeCount: edges.length,
  };
}

function exportMermaid(concepts, edges, options = {}) {
  const { maxNodes = 100, direction = 'LR' } = options;
  const lines = ['```mermaid', `graph ${direction}`];

  // 统计出现次数，选出现最频繁的节点
  const nodeWeight = {};
  for (const e of edges) {
    nodeWeight[e.source] = (nodeWeight[e.source] || 0) + 1;
    nodeWeight[e.target] = (nodeWeight[e.target] || 0) + 1;
  }

  const topNodes = Object.entries(nodeWeight)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxNodes)
    .map(([name]) => name);

  const topSet = new Set(topNodes);
  const filteredEdges = edges.filter(e => topSet.has(e.source) && topSet.has(e.target));

  // 生成节点和边
  const nodeIds = {};
  const relationStyles = {
    drives: '==>',
    leads_to: '==>',
    enables: '-->',
    implements: '-.->',
    contradicts: '--x',
    prevents: '-.->',
    improves: '-->',
    contains: '-->',
    depends_on: '-->',
    relates_to: '---',
    similar_to: '---',
    extends: '-->',
    challenges: '--x',
    tradeoff_with: '---',
  };

  for (const name of topNodes) {
    const id = `n${Object.keys(nodeIds).length}`;
    nodeIds[name] = id;
    const safeName = name.replace(/"/g, "'").substring(0, 40);
    lines.push(`  ${id}["${safeName}"]`);
  }

  for (const e of filteredEdges) {
    const s = nodeIds[e.source], t = nodeIds[e.target];
    if (!s || !t) continue;
    const style = relationStyles[e.relation] || '---';
    const label = e.evidence ? e.evidence.substring(0, 30) : '';
    lines.push(`  ${s} ${style}|${label}| ${t}`);
  }

  lines.push('```');
  return lines.join('\n');
}

function exportMarkdown(concepts, edges, options = {}) {
  const { maxEdges = 50 } = options;
  const lines = ['# ThoughtGraph 导出报告', ''];

  // 统计
  const edgeTypes = {};
  for (const e of edges) {
    edgeTypes[e.relation] = (edgeTypes[e.relation] || 0) + 1;
  }

  lines.push('## 统计');
  lines.push(`- 概念节点: ${concepts.length}`);
  lines.push(`- 发现关系: ${edges.length}`);
  lines.push('');

  lines.push('## 关系类型分布');
  lines.push('| 类型 | 数量 |');
  lines.push('|------|------|');
  for (const [type, count] of Object.entries(edgeTypes).sort((a, b) => b[1] - a[1]).slice(0, 15)) {
    lines.push(`| ${type} | ${count} |`);
  }
  lines.push('');

  lines.push('## 关键关系 (Top 50)');
  lines.push('| 来源 | 关系 | 目标 | 置信度 | 证据 |');
  lines.push('|------|------|------|--------|------|');
  for (const e of edges.sort((a, b) => b.confidence - a.confidence).slice(0, maxEdges)) {
    const src = e.source.substring(0, 30);
    const tgt = e.target.substring(0, 30);
    const evd = (e.evidence || '').substring(0, 40);
    lines.push(`| ${src} | ${e.relation} | ${tgt} | ${e.confidence} | ${evd} |`);
  }

  return lines.join('\n');
}

module.exports = { exportJSON, exportMermaid, exportMarkdown };
