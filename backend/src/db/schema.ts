import { mysqlTable, serial, varchar, int, decimal, date, datetime, text, boolean, uniqueIndex, index } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === MASTER TABLES ===

export const cities = mysqlTable("cities", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  state: varchar("state", { length: 100 }),
});

export const programs = mysqlTable("programs", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  durationMonths: int("duration_months").notNull(),
  baseFee: decimal("base_fee", { precision: 10, scale: 2 }).notNull(),
});

export const batches = mysqlTable("batches", {
  id: serial("id").primaryKey(),
  programId: int("program_id").notNull().references(() => programs.id),
  name: varchar("name", { length: 100 }).notNull(),
  startDate: date("start_date").notNull(),
  endDate: date("end_date").notNull(),
  capacity: int("capacity").notNull(),
}, (table) => ({
  programIdx: index("batch_program_idx").on(table.programId),
}));

// === CORE ENTITIES ===

export const students = mysqlTable("students", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 150 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }),
  cityId: int("city_id").references(() => cities.id),
  programId: int("program_id").notNull().references(() => programs.id),
  batchId: int("batch_id").notNull().references(() => batches.id),
  status: varchar("status", { length: 20 }).notNull().default("Active"), // Active, Completed, Dropped
  joinedAt: datetime("joined_at").default(new Date()),
}, (table) => ({
  batchIdx: index("student_batch_idx").on(table.batchId),
  programIdx: index("student_program_idx").on(table.programId),
  statusIdx: index("student_status_idx").on(table.status),
}));

export const attendance = mysqlTable("attendance", {
  id: serial("id").primaryKey(),
  studentId: int("student_id").notNull().references(() => students.id),
  batchId: int("batch_id").notNull().references(() => batches.id),
  date: date("date").notNull(),
  status: varchar("status", { length: 20 }).notNull(), // Present, Absent
}, (table) => ({
  uniqueAttendance: uniqueIndex("unique_student_batch_date").on(table.studentId, table.batchId, table.date),
  batchDateIdx: index("attendance_batch_date_idx").on(table.batchId, table.date),
}));

export const assessments = mysqlTable("assessments", {
  id: serial("id").primaryKey(),
  batchId: int("batch_id").notNull().references(() => batches.id),
  title: varchar("title", { length: 200 }).notNull(),
  date: date("date").notNull(),
  maxMarks: int("max_marks").notNull(),
}, (table) => ({
  batchIdx: index("assessment_batch_idx").on(table.batchId),
}));

export const studentAssessments = mysqlTable("student_assessments", {
  id: serial("id").primaryKey(),
  assessmentId: int("assessment_id").notNull().references(() => assessments.id),
  studentId: int("student_id").notNull().references(() => students.id),
  marks: decimal("marks", { precision: 5, scale: 2 }).notNull(),
}, (table) => ({
  uniqueStudentAssessment: uniqueIndex("unique_student_assessment").on(table.assessmentId, table.studentId),
}));

export const payments = mysqlTable("payments", {
  id: serial("id").primaryKey(),
  studentId: int("student_id").notNull().references(() => students.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // Fee, Installment, Adjustment
  date: date("date").notNull(),
  remarks: text("remarks"),
}, (table) => ({
  studentIdx: index("payment_student_idx").on(table.studentId),
}));

// === RELATIONS ===

export const citiesRelations = relations(cities, ({ many }) => ({
  students: many(students),
}));

export const programsRelations = relations(programs, ({ many }) => ({
  batches: many(batches),
  students: many(students),
}));

export const batchesRelations = relations(batches, ({ one, many }) => ({
  program: one(programs, {
    fields: [batches.programId],
    references: [programs.id],
  }),
  students: many(students),
  attendance: many(attendance),
  assessments: many(assessments),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  city: one(cities, {
    fields: [students.cityId],
    references: [cities.id],
  }),
  program: one(programs, {
    fields: [students.programId],
    references: [programs.id],
  }),
  batch: one(batches, {
    fields: [students.batchId],
    references: [batches.id],
  }),
  attendance: many(attendance),
  studentAssessments: many(studentAssessments),
  payments: many(payments),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  student: one(students, {
    fields: [attendance.studentId],
    references: [students.id],
  }),
  batch: one(batches, {
    fields: [attendance.batchId],
    references: [batches.id],
  }),
}));

export const assessmentsRelations = relations(assessments, ({ one, many }) => ({
  batch: one(batches, {
    fields: [assessments.batchId],
    references: [batches.id],
  }),
  studentAssessments: many(studentAssessments),
}));

export const studentAssessmentsRelations = relations(studentAssessments, ({ one }) => ({
  assessment: one(assessments, {
    fields: [studentAssessments.assessmentId],
    references: [assessments.id],
  }),
  student: one(students, {
    fields: [studentAssessments.studentId],
    references: [students.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  student: one(students, {
    fields: [payments.studentId],
    references: [students.id],
  }),
}));

// === ZOD SCHEMAS ===

export const insertCitySchema = createInsertSchema(cities);
export const insertProgramSchema = createInsertSchema(programs);
export const insertBatchSchema = createInsertSchema(batches);
export const insertStudentSchema = createInsertSchema(students);
export const insertAttendanceSchema = createInsertSchema(attendance);
export const insertAssessmentSchema = createInsertSchema(assessments);
export const insertStudentAssessmentSchema = createInsertSchema(studentAssessments);
export const insertPaymentSchema = createInsertSchema(payments);

// === TYPE EXPORTS ===

export type City = typeof cities.$inferSelect;
export type Program = typeof programs.$inferSelect;
export type Batch = typeof batches.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Attendance = typeof attendance.$inferSelect;
export type Assessment = typeof assessments.$inferSelect;
export type StudentAssessment = typeof studentAssessments.$inferSelect;
export type Payment = typeof payments.$inferSelect;
