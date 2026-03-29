import { GoogleGenerativeAI } from '@google/generative-ai';
import { AIResponse } from './types';

// ============================================
// AI PROVIDER CONFIGURATION
// Change this to swap between Gemini and OpenAI
// ============================================

type AIProvider = 'gemini' | 'openai';
const CURRENT_PROVIDER: AIProvider = 'gemini';

// Gemini model - using latest free tier model
const GEMINI_MODEL = 'gemini-2.5-flash-lite';

// ============================================
// GEMINI IMPLEMENTATION (Default - Free Tier)
// ============================================

async function callGemini(systemPrompt: string, userPrompt: string): Promise<string> {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

  const model = genAI.getGenerativeModel({
    model: GEMINI_MODEL,
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });

  const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;
  const result = await model.generateContent(fullPrompt);
  const response = result.response;
  return response.text();
}

// ============================================
// OPENAI IMPLEMENTATION (Uncomment to use)
// ============================================

/*
import OpenAI from 'openai';

const OPENAI_MODEL = 'gpt-4o';

async function callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const completion = await openai.chat.completions.create({
    model: OPENAI_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content || '';
}
*/

// ============================================
// UNIFIED INTERFACE
// ============================================

// Generic version — use when the response shape isn't AIResponse (e.g., comparison verdict)
export async function callAIJSON<T>(systemPrompt: string, userPrompt: string): Promise<T> {
  let responseText: string;

  if (CURRENT_PROVIDER === 'gemini') {
    responseText = await callGemini(systemPrompt, userPrompt);
  } else {
    throw new Error('OpenAI provider not configured.');
  }

  responseText = responseText
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  try {
    return JSON.parse(responseText) as T;
  } catch {
    console.error('Failed to parse AI response:', responseText);
    throw new Error('Invalid JSON response from AI');
  }
}

export async function callAI(systemPrompt: string, userPrompt: string): Promise<AIResponse> {
  let responseText: string;

  if (CURRENT_PROVIDER === 'gemini') {
    responseText = await callGemini(systemPrompt, userPrompt);
  } else {
    // Uncomment below and comment above to use OpenAI
    // responseText = await callOpenAI(systemPrompt, userPrompt);
    throw new Error('OpenAI provider not configured. Uncomment the implementation in ai-provider.ts');
  }

  // Clean up response (remove markdown code blocks if present)
  responseText = responseText
    .replace(/```json\n?/g, '')
    .replace(/```\n?/g, '')
    .trim();

  try {
    return JSON.parse(responseText) as AIResponse;
  } catch (error) {
    console.error('Failed to parse AI response:', responseText);
    throw new Error('Invalid JSON response from AI');
  }
}

export function getCurrentProvider(): AIProvider {
  return CURRENT_PROVIDER;
}

export function getCurrentModel(): string {
  return CURRENT_PROVIDER === 'gemini' ? GEMINI_MODEL : 'gpt-4o';
}
