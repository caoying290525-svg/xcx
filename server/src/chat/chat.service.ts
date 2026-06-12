import { Injectable } from '@nestjs/common';

// Coze API configuration
const COZE_API_BASE = process.env.COZE_API_BASE_URL || 'https://api.coze.cn';
const COZE_API_TOKEN = process.env.COZE_WORKLOAD_API_TOKEN || '';
const BOT_ID = '7650404255077072915'; // AI研学导师

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable()
export class ChatService {
  async chat(
    message: string,
    userId: string,
    conversationId?: string,
  ): Promise<{ content: string; conversationId: string; chatId: string }> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${COZE_API_TOKEN}`,
      'Content-Type': 'application/json',
    };

    const body: Record<string, unknown> = {
      bot_id: BOT_ID,
      user_id: userId,
      stream: false,
      additional_messages: [
        {
          role: 'user',
          content: message,
          content_type: 'text',
        },
      ],
      auto_save_history: true,
    };

    if (conversationId) {
      body.conversation_id = conversationId;
    }

    console.log('[ChatService] Calling Coze API:', {
      url: `${COZE_API_BASE}/v3/chat`,
      botId: BOT_ID,
      userId,
      conversationId,
      message,
    });

    const response = await fetch(`${COZE_API_BASE}/v3/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ChatService] API error:', response.status, errorText);
      throw new Error(`Coze API error: ${response.status}`);
    }

    const data = await response.json();
    console.log('[ChatService] API response:', JSON.stringify(data, null, 2));

    const chatId = data.data?.id || '';
    const convId = data.data?.conversation_id || '';
    const messages = data.data?.messages || [];

    // Find the assistant's answer
    let content = '';
    for (const msg of messages) {
      if (msg.role === 'assistant' && msg.type === 'answer') {
        content = msg.content || '';
        break;
      }
    }

    return {
      content,
      conversationId: convId,
      chatId,
    };
  }

  async *chatStream(
    message: string,
    userId: string,
    conversationId?: string,
  ): AsyncGenerator<string> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${COZE_API_TOKEN}`,
      'Content-Type': 'application/json',
    };

    const body: Record<string, unknown> = {
      bot_id: BOT_ID,
      user_id: userId,
      stream: true,
      additional_messages: [
        {
          role: 'user',
          content: message,
          content_type: 'text',
        },
      ],
      auto_save_history: true,
    };

    if (conversationId) {
      body.conversation_id = conversationId;
    }

    console.log('[ChatService] Calling Coze API (stream):', {
      url: `${COZE_API_BASE}/v3/chat`,
      botId: BOT_ID,
      userId,
      conversationId,
      message,
    });

    const response = await fetch(`${COZE_API_BASE}/v3/chat`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[ChatService] API error:', response.status, errorText);
      throw new Error(`Coze API error: ${response.status}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let buffer = '';
    let currentEvent = '';
    let convId = conversationId || '';
    let chatId = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();

        if (trimmed === '') {
          currentEvent = '';
          continue;
        }

        if (trimmed.startsWith('event:')) {
          currentEvent = trimmed.slice('event:'.length).trim();
          continue;
        }

        if (trimmed.startsWith('data:')) {
          const raw = trimmed.slice('data:'.length).trim();

          if (currentEvent === 'done' || raw === '[DONE]') {
            yield `data: ${JSON.stringify({ type: 'done', conversationId: convId, chatId })}\n\n`;
            continue;
          }

          try {
            const data = JSON.parse(raw);

            if (currentEvent === 'conversation.chat.created') {
              chatId = data.id || '';
              convId = data.conversation_id || convId;
              yield `data: ${JSON.stringify({ type: 'created', conversationId: convId, chatId })}\n\n`;
            } else if (currentEvent === 'conversation.message.delta') {
              if (data.content) {
                yield `data: ${JSON.stringify({ type: 'delta', content: data.content })}\n\n`;
              }
            } else if (currentEvent === 'conversation.message.completed') {
              if (data.role === 'assistant' && data.type === 'answer') {
                yield `data: ${JSON.stringify({ type: 'completed', content: data.content })}\n\n`;
              }
            } else if (currentEvent === 'conversation.chat.completed') {
              yield `data: ${JSON.stringify({ type: 'chat_completed', conversationId: convId, chatId })}\n\n`;
            } else if (currentEvent === 'conversation.chat.failed') {
              yield `data: ${JSON.stringify({ type: 'error', message: data.msg || 'Chat failed' })}\n\n`;
            }
          } catch {
            // Skip invalid JSON
          }
        }
      }
    }
  }
}
