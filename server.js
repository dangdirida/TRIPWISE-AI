require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const OpenAI = require('openai');

const app = express();
const PORT = process.env.PORT || 3456;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

/** 결제 없이 사용: 입력값으로 구조화된 일정 템플릿 (OpenAI 미사용) */
function generateSimpleItinerary(destination, duration, people, budget, styles) {
  const dest = (destination || '여행지').trim();
  const days = duration && /(\d+)박/.test(duration) ? parseInt(RegExp.$1, 10) : 2;
  const styleList = Array.isArray(styles) && styles.length ? styles : ['관광·명소'];
  const styleNote = styleList.slice(0, 3).join(', ') + ' 위주.';

  let text = `# ${dest} 여행 일정\n\n`;
  text += `**기간** ${duration || days + '박'}\n`;
  if (people) text += `**인원** ${people}\n`;
  if (budget) text += `**예산** ${budget}\n`;
  text += `**스타일** ${styleNote}\n\n---\n\n`;

  const templates = [
    { morning: '대표 사원/사적지 방문', afternoon: '근처 거리·시장 점심 + 쇼핑', evening: '야경 전망대 또는 번화가 디너' },
    { morning: '유명 시장/거리 브런치', afternoon: '박물관 또는 공원', evening: '로컬 맛집 저녁' },
    { morning: '전망대 또는 자연 경관', afternoon: '관광명소 + 카페 휴식', evening: '야경 스팟' },
  ];

  for (let d = 1; d <= days; d++) {
    const t = templates[(d - 1) % templates.length];
    text += `## Day ${d}\n\n`;
    text += `**오전** – ${t.morning}\n\n`;
    text += `**오후** – ${t.afternoon}\n\n`;
    text += `**저녁** – ${t.evening}\n\n`;
    if (d < days) text += '\n';
  }

  text += `\n---\n\n※ 실제 장소명이 포함된 상세 일정은 OpenAI API를 사용하면 받을 수 있어요. ✨ ${dest}에서 좋은 시간 보내세요!`;
  return text;
}

app.post('/api/generate-itinerary', async (req, res) => {
  const { destination, duration, people, budget, styles } = req.body || {};

  if (!destination || !destination.trim()) {
    return res.status(400).json({ error: '여행지를 입력해 주세요.' });
  }

  const dest = destination.trim();
  const styleList = Array.isArray(styles) ? styles : (styles ? String(styles).split(',').map(s => s.trim()).filter(Boolean) : []);

  if (openai) {
    const styleText = styleList.length ? `선호 여행 스타일: ${styleList.join(', ')}.` : '';
    const peopleText = people ? `인원: ${people}.` : '';
    const budgetText = budget ? `예산: ${budget}.` : '';
    const durationText = duration ? `여행 기간: ${duration}.` : '';

    const systemPrompt = `You are an expert travel planner. Create detailed, realistic day-by-day itineraries.

STRICT RULES:
1. Output in Korean only.
2. Each day MUST include exactly 3-5 specific, real places (attractions, restaurants, landmarks). Use actual names—no generic phrases like "a cafe", "local food", "some restaurant".
3. Plan a geographically efficient route: group nearby places in the same half-day to minimize travel time.
4. Use this exact structure for every day:

## Day N
**오전** – [Specific place 1], [Specific place 2]
**오후** – [Specific place 3], [Specific place 4]
**저녁** – [Specific place 5] 또는 [Specific restaurant name]에서 디너

5. Include real: temples/shrines, markets, streets, observation decks, museums, famous restaurants or dish names, shopping areas. Research well-known spots for the destination.
6. No vague activities. Every line must name a real place or a specific activity at a named location.
7. Optional: one short practical tip per day (transport or opening hours) if helpful.
8. Use markdown: ## for days, **오전/오후/저녁** for time blocks, real place names in the same line.`;

    const userPrompt = `Create a detailed, realistic travel itinerary with REAL place names.

- 목적지: ${dest}
${durationText ? `- ${durationText}` : ''}
${peopleText ? `- ${peopleText}` : ''}
${budgetText ? `- ${budgetText}` : ''}
${styleText ? `- ${styleText}` : ''}

Requirements:
- Each day: 3-5 specific places (real attractions, restaurants, landmarks). No generic "go to a cafe" or "eat food".
- Use actual place names (e.g. Sensoji Temple, Nakamise Street, Tokyo Skytree).
- Keep the route geographically efficient (nearby places together).
- Format: Day 1 / Day 2... then 오전 / 오후 / 저녁 with specific locations on each line.
- Answer in Korean only.`;

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 2500,
        temperature: 0.5,
      });

      const content = completion.choices[0]?.message?.content || '';
      if (content) {
        return res.json({ itinerary: content });
      }
    } catch (err) {
      console.error('OpenAI API error:', err.message);
    }
  }

  const itinerary = generateSimpleItinerary(dest, duration, people, budget, styleList);
  res.json({ itinerary });
});

app.listen(PORT, () => {
  console.log(`TRIPWISE AI server running at http://localhost:${PORT}`);
});
