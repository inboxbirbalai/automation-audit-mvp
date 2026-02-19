import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { AUDIT_SYSTEM_PROMPT, generateAuditId } from '@/lib/prompt';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface AuditInput {
  role: string;
  industry: string;
  tasks: string[];
  tools: string[];
  timeWasters: string[];
}

export async function POST(request: NextRequest) {
  try {
    const input: AuditInput = await request.json();

    // Build the user message with their input
    const userMessage = `
## User Context

- Role: ${input.role}
- Industry: ${input.industry || 'Not specified'}

## Daily Tasks:
${input.tasks.map(t => `- ${t}`).join('\n')}

## Currently Using:
${input.tools.length > 0 ? input.tools.map(t => `- ${t}`).join('\n') : '- None mentioned'}

## Biggest Time Wasters:
${input.timeWasters.length > 0 ? input.timeWasters.map(t => `- ${t}`).join('\n') : '- Not specified'}

Please analyze and provide your automation audit using the 3-3-3 framework.
    `;

    // Call OpenAI
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Cheap + fast
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: AUDIT_SYSTEM_PROMPT },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.7,
    });

    const response = completion.choices[0]?.message?.content;
    
    if (!response) {
      throw new Error('No response from OpenAI');
    }

    const auditResult = JSON.parse(response);
    
    // Add metadata
    auditResult.auditId = generateAuditId();
    auditResult.timestamp = new Date().toISOString();

    return NextResponse.json(auditResult);
  } catch (error) {
    console.error('Audit error:', error);
    return NextResponse.json(
      { error: 'Failed to generate audit' },
      { status: 500 }
    );
  }
}
