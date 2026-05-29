/**
 * llm-classifier.js — LLM 辅助关系分类（可选）
 * 
 * 规则引擎能处理 ~60% 的场景（标题层级、关键词共现、名称包含）
 * LLM 推理能处理剩余的 ~40%（跨文档语义、隐含因果、对比关系）
 * 
 * 用户需要设置 OPENAI_API_KEY 或兼容的 API endpoint
 * 不依赖特定模型，任何兼容 OpenAI API 的服务都可以
 */

const https = require('https');
const http = require('http');

/**
 * 用 LLM 对一批候选边进行关系分类
 */
async function classifyWithLLM(candidateEdges, concepts, options = {}) {
  const {
    apiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY,
    apiUrl = process.env.LLM_API_URL || 'https://api.openai.com/v1/chat/completions',
    model = process.env.LLM_MODEL || 'gpt-4o-mini',
    batchSize = 20,
    temperature = 0.1, // 低温度 = 稳定输出
  } = options;

  if (!apiKey) {
    console.log('⚠️  未设置 LLM_API_KEY，跳过 LLM 分类（仅使用规则引擎）');
    return candidateEdges; // 不回退，保持原有分类
  }

  const results = [];

  for (let i = 0; i < candidateEdges.length; i += batchSize) {
    const batch = candidateEdges.slice(i, i + batchSize);
    if (batch.length === 0) break;

    const classified = await classifyBatch(batch, apiKey, apiUrl, model, temperature);
    results.push(...classified);
  }

  return results;
}

async function classifyBatch(batch, apiKey, apiUrl, model, temperature) {
  const pairs = batch.map((e, idx) => 
    `${idx}. "${e.source}" ↔ "${e.target}" (规则推测: ${e.relation}, 证据: ${e.evidence || '无'})`
  ).join('\n');

  const prompt = `你是一个知识图谱关系分类器。对于以下概念对，请推断它们之间最准确的关系类型。

可用关系类型（从37种中选择）：
- causal: drives, enables, leads_to, implements, contradicts, prevents, requires, improves, replaces, inspires, challenges, proves
- structural: contains, part_of, depends_on, instance_of, layer_of, variant_of
- semantic: relates_to, similar_to, contrasts_with, extends, cites, exemplifies, compares, same_topic, prerequisite_for, tradeoff_with

概念对：
${pairs}

请只返回 JSON 数组，每个元素包含 id（序号）、relation（关系类型）、reason（一句话理由）：
[{"id": 0, "relation": "drives", "reason": "GPU算力是深度学习训练的基础驱动力"}]`;

  try {
    const url = new URL(apiUrl);
    const isHttps = url.protocol === 'https:';
    const transport = isHttps ? https : http;

    const body = JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
      temperature,
      max_tokens: 500,
    });

    const response = await new Promise((resolve, reject) => {
      const req = transport.request(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        timeout: 30000,
      }, (res) => {
        let data = '';
        res.on('data', chunk => data += chunk);
        res.on('end', () => resolve(data));
      });
      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
      req.write(body);
      req.end();
    });

    const parsed = JSON.parse(response);
    const llmResult = parsed.choices?.[0]?.message?.content || '[]';
    
    // 提取 JSON（可能包裹在 ```json 中）
    const jsonMatch = llmResult.match(/\[[\s\S]*\]/);
    if (!jsonMatch) return batch;

    const classifications = JSON.parse(jsonMatch[0]);
    
    // 合并 LLM 分类结果
    for (const cls of classifications) {
      if (cls.id >= 0 && cls.id < batch.length && cls.relation) {
        batch[cls.id].relation = cls.relation;
        batch[cls.id].llmReason = cls.reason;
        if (batch[cls.id].confidence < 0.6) {
          batch[cls.id].confidence = 0.6; // LLM 提升置信度底线
        }
      }
    }

    return batch;
  } catch (err) {
    console.log(`   LLM 分类失败: ${err.message}，回退到规则引擎结果`);
    return batch;
  }
}

module.exports = { classifyWithLLM };
