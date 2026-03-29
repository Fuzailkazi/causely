import { NextRequest, NextResponse } from 'next/server';
import { callAIJSON } from '@/lib/ai-provider';

export const runtime = 'nodejs';

interface WebsiteAnalysis {
  companyName: string | null;
  productDescription: string | null;
  targetUsers: string[] | null;
  stage: 'idea' | 'early' | 'growth' | 'scale' | null;
  keyFeatures: string[] | null;
  valueProposition: string | null;
  industry: string | null;
}

function extractText(html: string): string {
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 5000);
}

function extractMeta(html: string) {
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const descMatch =
    html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*name=["']description["']/i);
  const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i);
  const ogDescMatch  = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i);

  return {
    title: titleMatch?.[1]?.trim() ?? ogTitleMatch?.[1]?.trim() ?? '',
    description: descMatch?.[1]?.trim() ?? ogDescMatch?.[1]?.trim() ?? '',
  };
}

export async function POST(request: NextRequest) {
  const { url } = await request.json().catch(() => ({}));

  if (!url || typeof url !== 'string') {
    return NextResponse.json({ error: 'URL required' }, { status: 400 });
  }

  // Normalise URL
  let normalised = url.trim();
  if (!/^https?:\/\//i.test(normalised)) normalised = 'https://' + normalised;

  try {
    const pageRes = await fetch(normalised, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; Causely/1.0; +https://causely.ai)' },
      signal: AbortSignal.timeout(10_000),
    });

    if (!pageRes.ok) throw new Error(`Page returned ${pageRes.status}`);

    const html = await pageRes.text();
    const { title, description } = extractMeta(html);
    const textContent = extractText(html);

    const prompt = `Analyze this website content and extract product information.

Website title: ${title}
Meta description: ${description}
Page content (first 5000 chars): ${textContent}

Return a JSON object with EXACTLY this shape:
{
  "companyName": "<company or product name>",
  "productDescription": "<one sentence: what the product does and who it's for>",
  "targetUsers": ["<user type 1>", "<user type 2>"],
  "stage": "idea" | "early" | "growth" | "scale",
  "keyFeatures": ["<feature 1>", "<feature 2>", "<feature 3>"],
  "valueProposition": "<main benefit in one sentence>",
  "industry": "<e.g. AI Security, Fintech, Developer Tools>"
}

Stage inference rules:
- "Join waitlist" / "Coming soon" / no product screenshots = "idea"
- Simple pricing / "Get started free" / few features = "early"
- Customer logos / case studies / multiple pricing tiers = "growth"
- Enterprise pricing / SOC2 / large team mentions = "scale"

Use null for any field you cannot determine. Return ONLY valid JSON, no markdown.`;

    const extracted = await callAIJSON<WebsiteAnalysis>(
      'You are a product analyst. Extract structured data from website content. Return only valid JSON.',
      prompt
    );

    return NextResponse.json({
      success: true,
      data: {
        url: normalised,
        companyName:        extracted.companyName,
        productDescription: extracted.productDescription,
        targetUsers:        extracted.targetUsers ?? [],
        stage:              extracted.stage,
        keyFeatures:        (extracted.keyFeatures ?? []).slice(0, 6),
        valueProposition:   extracted.valueProposition,
        industry:           extracted.industry,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('[analyze-website]', msg);
    return NextResponse.json(
      { error: 'Failed to analyze website. Please enter your details manually.' },
      { status: 500 }
    );
  }
}
