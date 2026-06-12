import {
  Controller,
  Post,
  Body,
  Query,
  Sse,
  MessageEvent,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async chat(
    @Body('message') message: string,
    @Body('userId') userId: string,
    @Body('conversationId') conversationId?: string,
  ) {
    console.log('[ChatController] POST /api/chat', {
      message,
      userId,
      conversationId,
    });

    const result = await this.chatService.chat(
      message,
      userId || 'default_user',
      conversationId,
    );

    return {
      code: 0,
      msg: 'success',
      data: result,
    };
  }

  @Sse('stream')
  chatStream(
    @Query('message') message: string,
    @Query('userId') userId: string,
    @Query('conversationId') conversationId?: string,
  ): Observable<MessageEvent> {
    console.log('[ChatController] SSE /api/chat/stream', {
      message,
      userId,
      conversationId,
    });

    const generator = this.chatService.chatStream(
      message,
      userId || 'default_user',
      conversationId || undefined,
    );

    return from(generator).pipe(
      map((data) => ({
        data: data.trim(),
      })),
    );
  }
}
