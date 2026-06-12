import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { getSupabaseClient } from '../storage/database/supabase-client';

interface EvaluationData {
  user_id: string;
  cultural_understanding: number;
  critical_thinking: number;
  innovation: number;
  communication: number;
  collaboration: number;
  overall_progress: number;
}

interface ProcessScore {
  attendance: number;
  safety: number;
  tools: number;
  data_quality: number;
  teamwork: number;
  participation: number;
}

interface HandbookScore {
  completeness: number;
  data_recording: number;
  drawing_quality: number;
  reflection_depth: number;
}

interface PresentationScore {
  content_logic: number;
  media_quality: number;
  presentation: number;
}

@Controller('evaluation')
export class EvaluationController {
  // 获取用户的5C素养完成度
  @Get('progress')
  async getProgress(@Query('user_id') userId: string) {
    const client = await getSupabaseClient();

    const { data, error } = await client
      .from('user_evaluations')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('获取评价数据失败:', error);
      throw new Error(`获取评价数据失败: ${error.message}`);
    }

    // 如果没有数据，返回初始值
    if (!data) {
      return {
        code: 200,
        data: {
          cultural_understanding: 0,
          critical_thinking: 0,
          innovation: 0,
          communication: 0,
          collaboration: 0,
          overall_progress: 0,
          process_score: null,
          handbook_score: null,
          presentation_score: null,
        },
      };
    }

    return {
      code: 200,
      data: {
        cultural_understanding: data.cultural_understanding,
        critical_thinking: data.critical_thinking,
        innovation: data.innovation,
        communication: data.communication,
        collaboration: data.collaboration,
        overall_progress: data.overall_progress,
        process_score: data.process_score,
        handbook_score: data.handbook_score,
        presentation_score: data.presentation_score,
      },
    };
  }

  // 保存用户的5C素养完成度
  @Post('progress')
  async saveProgress(@Body() body: EvaluationData) {
    const client = await getSupabaseClient();

    const { data, error } = await client
      .from('user_evaluations')
      .upsert(
        {
          user_id: body.user_id,
          cultural_understanding: body.cultural_understanding,
          critical_thinking: body.critical_thinking,
          innovation: body.innovation,
          communication: body.communication,
          collaboration: body.collaboration,
          overall_progress: body.overall_progress,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) {
      console.error('保存评价数据失败:', error);
      throw new Error(`保存评价数据失败: ${error.message}`);
    }

    return {
      code: 200,
      data: data,
      msg: '保存成功',
    };
  }

  // 保存研学过程表现评价
  @Post('process')
  async saveProcessScore(
    @Body() body: { user_id: string; scores: ProcessScore }
  ) {
    const client = await getSupabaseClient();

    const totalScore =
      body.scores.attendance +
      body.scores.safety +
      body.scores.tools +
      body.scores.data_quality +
      body.scores.teamwork +
      body.scores.participation;

    const { data, error } = await client
      .from('user_evaluations')
      .upsert(
        {
          user_id: body.user_id,
          process_score: body.scores,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) {
      console.error('保存过程评价失败:', error);
      throw new Error(`保存过程评价失败: ${error.message}`);
    }

    return {
      code: 200,
      data: { total_score: totalScore, max_score: 30 },
      msg: '保存成功',
    };
  }

  // 保存研学手册评价
  @Post('handbook')
  async saveHandbookScore(
    @Body() body: { user_id: string; scores: HandbookScore }
  ) {
    const client = await getSupabaseClient();

    const totalScore =
      body.scores.completeness +
      body.scores.data_recording +
      body.scores.drawing_quality +
      body.scores.reflection_depth;

    const { data, error } = await client
      .from('user_evaluations')
      .upsert(
        {
          user_id: body.user_id,
          handbook_score: body.scores,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) {
      console.error('保存手册评价失败:', error);
      throw new Error(`保存手册评价失败: ${error.message}`);
    }

    return {
      code: 200,
      data: { total_score: totalScore, max_score: 25 },
      msg: '保存成功',
    };
  }

  // 保存研学汇报评价
  @Post('presentation')
  async savePresentationScore(
    @Body() body: { user_id: string; scores: PresentationScore }
  ) {
    const client = await getSupabaseClient();

    const totalScore =
      body.scores.content_logic +
      body.scores.media_quality +
      body.scores.presentation;

    const { data, error } = await client
      .from('user_evaluations')
      .upsert(
        {
          user_id: body.user_id,
          presentation_score: body.scores,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (error) {
      console.error('保存汇报评价失败:', error);
      throw new Error(`保存汇报评价失败: ${error.message}`);
    }

    return {
      code: 200,
      data: { total_score: totalScore, max_score: 16 },
      msg: '保存成功',
    };
  }

  // 重置用户评价数据（新用户登录时调用）
  @Post('reset')
  async resetEvaluation(@Body() body: { user_id: string }) {
    const client = await getSupabaseClient();

    const { error } = await client
      .from('user_evaluations')
      .delete()
      .eq('user_id', body.user_id);

    if (error) {
      console.error('重置评价数据失败:', error);
      throw new Error(`重置评价数据失败: ${error.message}`);
    }

    return {
      code: 200,
      msg: '重置成功',
    };
  }
}
