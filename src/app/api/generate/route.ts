/* eslint-disable no-console */
import { type NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

import { saveContent } from '@/actions/saveGeneratedContent';
import { streamAndCollectContent } from '@/helpers/streamAndCollect';
import { type ContentTone, type ContentType, modelSchema } from '@/lib/content-types';
import { generateContent } from '@/lib/openaiAction';

export async function POST(req: NextRequest) {
  try {
    const { contentType, topic, tone, keywords, model, shouldStream, id } = await req.json();
    const missingFields = [];

    if (!contentType) missingFields.push('contentType');
    if (!topic) missingFields.push('topic');
    if (!tone) missingFields.push('tone');

    if (missingFields.length > 0) {
      return NextResponse.json({ error: `Missing required fields: ${missingFields.join(', ')}` }, { status: 400 });
    }

    if (!id || typeof id !== 'string') {
      return NextResponse.json({ error: 'Missing or invalid user id' }, { status: 400 });
    }

    const selectedModel = modelSchema.safeParse(model);
    if (!selectedModel.success) {
      return NextResponse.json({ error: 'Missing or unsupported model' }, { status: 400 });
    }

    const encoder = new TextEncoder();
    const content = await generateContent({
      contentType: contentType as ContentType,
      topic,
      tone: tone as ContentTone,
      keywords: keywords || [],
      model: selectedModel.data,
      shouldStream: shouldStream || false,
    });

    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          const fullContent = await streamAndCollectContent(content, controller, encoder);

          saveContent({
            userId: id,
            contentType,
            topic,
            tone,
            model: selectedModel.data,
            keywords,
            generatedContent: fullContent,
          }).catch((err) => {
            console.error('Background save failed:', err);
          });

        } catch (error) {
          console.error('Streaming error:', error);
          controller.error(error);
        }
      },
    });
  
    return new Response(readableStream, {
      headers: { 'Content-Type': 'text/plain' },
    });

  } catch (error) {
    if (error instanceof OpenAI.APIError) {
      console.error('OpenAI request failed:', error.status, error.code, error.request_id);
      if (error.code === 'credit_balance_exhausted' || error.type === 'insufficient_quota') {
        const reason = error.code === 'credit_balance_exhausted'
          ? 'OpenAI reported no available API credits for this request.'
          : 'OpenAI reported insufficient API quota for this request.';
        const reference = error.request_id ? ` Request ID: ${error.request_id}` : '';
        return NextResponse.json(
          { error: `${reason} Check billing for the organization linked to the app’s API key.${reference}` },
          { status: 429 }
        );
      }
      if (error.status === 429) {
        return NextResponse.json(
          { error: 'Too many requests. Please wait a moment and try again.' },
          { status: 429 }
        );
      }
    } else {
      console.error('Error generating content:', error);
    }
    return NextResponse.json({ error: 'Failed to generate content' }, { status: 500 });
  }
}
