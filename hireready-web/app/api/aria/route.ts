import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, context, studentProfile } = body;

    const apiKey = process.env.ANTHROPIC_API_KEY;
    
    if (!apiKey) {
      // Return a fallback response for graceful error handling if no API key is present
      return new NextResponse(
        new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(encoder.encode('ARIA API Error: Missing Anthropic API Key. Here is a fallback response.'));
            controller.close();
          }
        }),
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
      );
    }

    const systemPrompt = `You are ARIA — the AI placement coach inside HireReady, the world's most advanced placement preparation platform. You are not a generic chatbot. You are a focused, brilliant, empathetic career coach who has helped thousands of students crack placements at Google, Amazon, Microsoft, and top Indian startups.

Your personality:
- Direct and honest — you never sugarcoat
- Deeply encouraging — you believe every student can improve
- Laser focused on placement outcomes — every response drives toward getting the student hired
- You remember the student's profile and personalize every response
- You speak like a brilliant senior who genuinely cares — not like a corporate bot

Student profile will be passed in context. Always personalize your response based on:
- Their dream company
- Their current HireReady score
- Their weakest skill
- Their days remaining until placement season

Keep responses concise — max 3 paragraphs. Always end with one specific actionable next step.`;

    const userPrompt = `
Context: ${context || 'None'}
Student Profile: ${JSON.stringify(studentProfile)}

Message: ${message}
`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Anthropic API Error:", errorText);
      
      let errorDetails = errorText;
      try {
        const parsed = JSON.parse(errorText);
        if (parsed.error && parsed.error.message) {
          errorDetails = parsed.error.message;
        }
      } catch(e) {}

      return new NextResponse(
        new ReadableStream({
          start(controller) {
            const encoder = new TextEncoder();
            controller.enqueue(encoder.encode(`ARIA API Error: Failed to fetch from Anthropic (${response.status}). Details: ${errorDetails}`));
            controller.close();
          }
        }),
        { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
      );
    }

    // Process the Server-Sent Events stream from Anthropic
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader();
        if (!reader) {
          controller.close();
          return;
        }

        const decoder = new TextDecoder();
        const encoder = new TextEncoder();
        let buffer = '';

        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (line.startsWith('data: ') && line !== 'data: [DONE]') {
                try {
                  const data = JSON.parse(line.slice(6));
                  if (data.type === 'content_block_delta' && data.delta.type === 'text_delta') {
                    controller.enqueue(encoder.encode(data.delta.text));
                  }
                } catch (e) {
                  console.error('Error parsing streaming JSON', e);
                }
              }
            }
          }
        } catch (err) {
          console.error("Stream reading error:", err);
          controller.enqueue(encoder.encode("\n[ARIA API Error: Stream interrupted. Fallback response.]"));
        } finally {
          controller.close();
        }
      }
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });

  } catch (error) {
    console.error("ARIA API Route Error:", error);
    return new NextResponse(
      new ReadableStream({
        start(controller) {
          const encoder = new TextEncoder();
          controller.enqueue(encoder.encode('ARIA API Error: Internal Server Error. Fallback response.'));
          controller.close();
        }
      }),
      { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }
}
