import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { hotelName, tripType, priorities } = await req.json();
    const prompt = `You are a hotel review analyst. Analyze and synthesize what travelers say about this hotel.

Hotel: ${hotelName}
Trip Type: ${tripType}
Priority Filters: ${priorities || 'General review themes'}

Please provide:
1. Overall sentiment summary (positive, mixed, or negative overall rating estimate)
2. Top 5 most praised aspects (with specific details)
3. Top 5 most common complaints (with context)
4. How this hotel performs for ${tripType} travelers specifically
5. Value assessment: Is it a good deal at full price? Discounted?
6. Common themes by category: Cleanliness, Location, Service, Amenities, Food
7. Hidden gems or quirks that reviewers mention
8. Verdict: Who should book this hotel and who should avoid it

Format with clear section headers and bullet points.`;

    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
