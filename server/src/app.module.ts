import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { DocumentModule } from './document/document.module';
import { EvaluationModule } from './evaluation/evaluation.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [DocumentModule, EvaluationModule, ChatModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
