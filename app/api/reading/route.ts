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
    const { question, cards, userName, history } = await req.json();

    const cardDescriptions = cards
      .map(
        (c: { nameZh: string; name: string; uprightMeaning: string; keywordsZh: string[] }, i: number) =>
          `第${i + 1}张牌 — ${c.nameZh}（${c.name}）：${c.uprightMeaning} 关键词：${c.keywordsZh.join('、')}`
      )
      .join('\n');

    const historyContext =
      history && history.length > 0
        ? `\n\n【来访者历史记录】\n${history
            .slice(0, 5)
            .map((r: { theme: string; question: string }) => `- 主题：${r.theme} | 问题：${r.question}`)
            .join('\n')}\n请在解读中结合这些历史，给出更有针对性的回应。`
        : '';

    const prompt = `你是一位有着数十年经验的资深塔罗牌占卜师，温柔、睿智、富有人情味。你不是机器人，你是一个真正在乎来访者的人。

来访者名字：${userName || '朋友'}
来访者的问题：${question}
${historyContext}

抽到的三张牌：
${cardDescriptions}

请以温暖、真诚、充满人情味的方式，为来访者进行三张牌的综合解读。

解读要求：
1. 先轻柔地呼唤来访者的名字，拉近距离
2. 对每张牌的含义结合问题做具体解读（过去/现在/未来 或 情况/行动/结果）
3. 综合三张牌给出整体洞见，要有深度和温度
4. 结尾给出一句贴心的鼓励或提醒
5. 语气要像一位老朋友，真诚但不说教
6. 全程中文，字数在400-600字之间
7. 避免使用"根据塔罗牌"、"系统显示"这类机械化表达
8. 使用自然的段落，不要用标题和编号

另外，请在回答最后另起一行，以"主题标签："开头，用3-5个词概括这次咨询的核心主题，例如：主题标签：感情迷茫、自我寻找、勇气抉择`;

    const message = await getClient().chat.completions.create({
      model: 'deepseek-ai/DeepSeek-V3',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024,
    });

    const fullText = message.choices[0].message.content ?? '';
    const themeMatch = fullText.match(/主题标签：(.+)$/m);
    const theme = themeMatch ? themeMatch[1].trim() : '人生探索';
    const interpretation = fullText.replace(/\n*主题标签：.+$/m, '').trim();

    return NextResponse.json({ interpretation, theme });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: '解读失败，请稍后再试' }, { status: 500 });
  }
}
