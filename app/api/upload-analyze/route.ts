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
    const formData = await req.formData();
    const file = formData.get('image') as File;
    const question = formData.get('question') as string;

    if (!file) {
      return NextResponse.json({ error: '请上传图片' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mimeType = file.type;

    const prompt = `你是一位经验丰富的塔罗牌占卜师，对各类塔罗牌系统都有深入了解（包括韦特塔罗、马赛塔罗、托特塔罗等主流牌组）。

请观察这张塔罗牌图片，并：
1. 首先识别这是哪张牌（如果能辨认出来）
2. 描述你在图片中看到的主要图像元素与象征符号
3. 根据图像内容解读这张牌的核心能量与含义
4. 分析正位与逆位的不同含义
${question ? `5. 针对这个具体问题给出解读：${question}` : '5. 给出通用的指导建议'}

请以温暖、真诚的占卜师口吻来回应，就像面对面交流一样。全程中文，300-500字。`;

    const message = await getClient().chat.completions.create({
      model: 'Pro/Qwen/Qwen2.5-VL-7B-Instruct',
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
            { type: 'text', text: prompt },
          ],
        },
      ],
      max_tokens: 1024,
    });

    const text = message.choices[0].message.content ?? '';
    return NextResponse.json({ analysis: text });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: '图片分析失败，请稍后再试' }, { status: 500 });
  }
}
