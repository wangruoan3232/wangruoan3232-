import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

function getClient() {
  return new OpenAI({
    apiKey: process.env.SILICONFLOW_API_KEY ?? 'placeholder',
    baseURL: 'https://api.siliconflow.cn/v1',
  });
}

export async function POST(req: NextRequest) {
  try {
    const { card, question } = await req.json();

    const prompt = `你是一位温柔博学的塔罗牌占卜师，像一位老朋友一样讲解牌义。

这张牌是：${card.nameZh}（${card.name}）
牌的描述：${card.description}
关键词：${card.keywordsZh.join('、')}
正位含义：${card.uprightMeaning}
逆位含义：${card.reversedMeaning}
${question ? `来访者的具体问题：${question}` : ''}

请以温暖、真诚的方式详细解读这张牌：
1. 这张牌的核心象征与能量
2. 在不同生活领域（感情、事业、个人成长）中的具体含义
3. 这张牌想对看到它的人说的话
4. 一个与这张牌相关的小提示或冥想建议
${question ? '5. 结合来访者的问题给出更有针对性的解读' : ''}

全程中文，字数在300-500字，语气温暖自然，不要用标题和编号。`;

    const message = await getClient().chat.completions.create({
      model: 'deepseek-ai/DeepSeek-V3',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 768,
    });

    const text = message.choices[0].message.content ?? '';
    return NextResponse.json({ meaning: text });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: '解读失败' }, { status: 500 });
  }
}
