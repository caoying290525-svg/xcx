import { pgTable, serial, timestamp, varchar, integer, jsonb, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"


export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 用户评价数据表 - 存储用户的5C素养完成度和评价数据
export const userEvaluations = pgTable(
  "user_evaluations",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    user_id: varchar("user_id", { length: 36 }).notNull(),
    
    // 5C素养得分 (0-100)
    culture_score: integer("culture_score").default(0).notNull(),
    critical_thinking_score: integer("critical_thinking_score").default(0).notNull(),
    innovation_score: integer("innovation_score").default(0).notNull(),
    communication_score: integer("communication_score").default(0).notNull(),
    cooperation_score: integer("cooperation_score").default(0).notNull(),
    
    // 研学过程表现评分 (各5分)
    process_attendance: integer("process_attendance").default(0).notNull(),
    process_safety: integer("process_safety").default(0).notNull(),
    process_tools: integer("process_tools").default(0).notNull(),
    process_data: integer("process_data").default(0).notNull(),
    process_teamwork: integer("process_teamwork").default(0).notNull(),
    process_engagement: integer("process_engagement").default(0).notNull(),
    
    // 研学手册完成评分
    handbook_completeness: integer("handbook_completeness").default(0).notNull(),
    handbook_data_quality: integer("handbook_data_quality").default(0).notNull(),
    handbook_drawings: integer("handbook_drawings").default(0).notNull(),
    handbook_reflection: integer("handbook_reflection").default(0).notNull(),
    
    // 研学汇报表现评分
    presentation_content: integer("presentation_content").default(0).notNull(),
    presentation_media: integer("presentation_media").default(0).notNull(),
    presentation_language: integer("presentation_language").default(0).notNull(),
    
    // 总分
    total_score: integer("total_score").default(0).notNull(),
    
    // 评价方式记录
    self_evaluated: integer("self_evaluated").default(0).notNull(), // 0-1
    peer_evaluated: integer("peer_evaluated").default(0).notNull(), // 0-1
    teacher_evaluated: integer("teacher_evaluated").default(0).notNull(), // 0-1
    
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("user_evaluations_user_id_idx").on(table.user_id),
    index("user_evaluations_updated_at_idx").on(table.updated_at),
  ]
);

export type UserEvaluation = typeof userEvaluations.$inferSelect;
