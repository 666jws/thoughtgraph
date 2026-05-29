/**
 * scanner.js — Markdown 扫描器
 * 
 * 从 markdown 文件中提取：
 * 1. 标题层级结构 → 概念节点
 * 2. 关键词/标签 → 概念标注
 * 3. 粗体/斜体 → 强调概念
 * 4. YAML frontmatter → 元数据
 */

const fs = require('fs');
const path = require('path');
const { glob } = require('glob');

/**
 * 扫描目录下所有 markdown 文件，提取概念节点
 */
async function scan(directory, options = {}) {
  const {
    pattern = '**/*.md',
    ignore = ['node_modules/**', '.git/**'],
    minLength = 2,
  } = options;

  const files = await glob(pattern, { cwd: directory, ignore, nodir: true });
  const concepts = [];
  const fileIndex = [];

  for (const relPath of files) {
    const fullPath = path.join(directory, relPath);
    const content = fs.readFileSync(fullPath, 'utf-8');
    const fileConcepts = extractConcepts(content, relPath, { minLength });
    
    if (fileConcepts.length > 0) {
      fileIndex.push({
        file: relPath,
        conceptCount: fileConcepts.length,
        title: fileConcepts.find(c => c.type === 'heading_h1')?.name || relPath,
      });
      concepts.push(...fileConcepts);
    }
  }

  return { concepts, fileIndex, fileCount: files.length };
}

/**
 * 从单个 markdown 文本提取概念
 */
function extractConcepts(content, sourceFile, options = {}) {
  const { minLength = 2 } = options;
  const concepts = [];
  const seen = new Set();

  // 1. 提取 YAML frontmatter
  let frontmatter = {};
  const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (fmMatch) {
    const fmText = fmMatch[1];
    fmText.split('\n').forEach(line => {
      const m = line.match(/^(\w[\w-]*):\s*(.+)/);
      if (m) frontmatter[m[1]] = m[2].trim();
    });
  }

  // 2. 提取标题层级
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      // 清理 markdown 格式
      const clean = text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
                        .replace(/[*_`~]+/g, '')
                        .trim();
      if (clean.length >= minLength && !seen.has(clean)) {
        seen.add(clean);
        concepts.push({
          type: `heading_h${level}`,
          name: clean,
          source: sourceFile,
          line: i + 1,
          level,
        });
      }
    }
  }

  // 3. 提取标签 (tag: xxx 或 #tag)
  const tagMatches = content.matchAll(/#([\w\u4e00-\u9fff-]{2,30})/g);
  for (const match of tagMatches) {
    const tag = match[1];
    if (!seen.has(`#${tag}`) && !/^\d+$/.test(tag)) {
      seen.add(`#${tag}`);
      concepts.push({
        type: 'tag',
        name: tag,
        source: sourceFile,
      });
    }
  }

  // 4. 提取粗体/重点概念
  const boldMatches = content.matchAll(/\*\*([^*]{2,80})\*\*/g);
  let boldCount = 0;
  for (const match of boldMatches) {
    if (boldCount > 10) break; // 每个文件最多10个
    const text = match[1].trim();
    if (text.length >= minLength && !seen.has(text) && !text.match(/^\d+$/)) {
      seen.add(text);
      boldCount++;
      concepts.push({
        type: 'emphasis',
        name: text,
        source: sourceFile,
      });
    }
  }

  // 5. 提取标注的关键句（> [!xxx] 或 **关键点** 等）
  const calloutMatches = content.matchAll(/> \[!(\w+)\]\s*(.+)/g);
  for (const match of calloutMatches) {
    const [_, type, text] = match;
    if (text.trim().length >= minLength && !seen.has(text.trim())) {
      seen.add(text.trim());
      concepts.push({
        type: `callout_${type.toLowerCase()}`,
        name: text.trim().substring(0, 120),
        source: sourceFile,
      });
    }
  }

  // 6. 提取链接文本（[text](url)）
  const linkMatches = content.matchAll(/\[([^\]]{2,80})\]\([^)]+\)/g);
  let linkCount = 0;
  for (const match of linkMatches) {
    if (linkCount > 15) break;
    const text = match[1].trim();
    if (text.length >= minLength && !seen.has(text)) {
      seen.add(text);
      linkCount++;
      concepts.push({
        type: 'link_reference',
        name: text,
        source: sourceFile,
      });
    }
  }

  // 7. 提取 frontmatter 中的标签和关键词
  if (frontmatter.tags) {
    const tags = typeof frontmatter.tags === 'string'
      ? frontmatter.tags.split(/[,\s]+/).filter(Boolean)
      : (Array.isArray(frontmatter.tags) ? frontmatter.tags : []);
    tags.forEach(t => {
      if (!seen.has(`fm:${t}`)) {
        seen.add(`fm:${t}`);
        concepts.push({ type: 'frontmatter_tag', name: t, source: sourceFile });
      }
    });
  }

  return concepts;
}

module.exports = { scan, extractConcepts };
