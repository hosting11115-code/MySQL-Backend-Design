import { z } from 'zod';
import { 
  insertStudentSchema, students, 
  insertAttendanceSchema, attendance, 
  insertAssessmentSchema, assessments, 
  insertPaymentSchema, payments,
  insertProgramSchema, programs,
  insertBatchSchema, batches,
  insertCitySchema, cities,
  insertStudentAssessmentSchema, studentAssessments
} from "./db/schema";

// Shared Error Schemas
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  conflict: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  // === DASHBOARD ===
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats',
      responses: {
        200: z.object({
          totalStudents: z.number(),
          activeStudents: z.number(),
          attendancePercentage: z.number(),
          totalRevenue: z.number(),
          pendingFees: z.number(),
        }),
      },
    },
  },

  // === STUDENTS ===
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/students',
      input: z.object({
        search: z.string().optional(),
        programId: z.coerce.number().optional(),
        batchId: z.coerce.number().optional(),
        status: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof students.$inferSelect & { 
          program: typeof programs.$inferSelect, 
          batch: typeof batches.$inferSelect 
        }>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/students/:id',
      responses: {
        200: z.custom<typeof students.$inferSelect & {
          payments: typeof payments.$inferSelect[],
          attendance: typeof attendance.$inferSelect[],
          studentAssessments: (typeof studentAssessments.$inferSelect & { assessment: typeof assessments.$inferSelect })[]
        }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/students',
      input: insertStudentSchema.omit({ id: true, joinedAt: true }),
      responses: {
        201: z.custom<typeof students.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/students/:id',
      input: insertStudentSchema.partial().omit({ id: true, joinedAt: true }),
      responses: {
        200: z.custom<typeof students.$inferSelect>(),
        400: errorSchemas.validation,
        404: errorSchemas.notFound,
      },
    },
  },

  // === ATTENDANCE ===
  attendance: {
    mark: {
      method: 'POST' as const,
      path: '/api/attendance',
      input: insertAttendanceSchema.omit({ id: true }),
      responses: {
        201: z.custom<typeof attendance.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/attendance',
      input: z.object({
        batchId: z.coerce.number().optional(),
        date: z.string().optional(),
      }),
      responses: {
        200: z.array(z.custom<typeof attendance.$inferSelect & { student: typeof students.$inferSelect }>()),
      },
    },
  },

  // === ASSESSMENTS ===
  assessments: {
    create: {
      method: 'POST' as const,
      path: '/api/assessments',
      input: insertAssessmentSchema.omit({ id: true }),
      responses: {
        201: z.custom<typeof assessments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/assessments',
      input: z.object({
        batchId: z.coerce.number().optional(),
      }),
      responses: {
        200: z.array(z.custom<typeof assessments.$inferSelect>()),
      },
    },
    recordMarks: {
      method: 'POST' as const,
      path: '/api/student-assessments',
      input: insertStudentAssessmentSchema.omit({ id: true }),
      responses: {
        201: z.custom<typeof studentAssessments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },

  // === PAYMENTS ===
  payments: {
    create: {
      method: 'POST' as const,
      path: '/api/payments',
      input: insertPaymentSchema.omit({ id: true }),
      responses: {
        201: z.custom<typeof payments.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/payments',
      input: z.object({
        studentId: z.coerce.number().optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof payments.$inferSelect & { student: typeof students.$inferSelect }>()),
      },
    },
  },

  // === MASTER DATA ===
  masters: {
    programs: {
      list: {
        method: 'GET' as const,
        path: '/api/programs',
        responses: {
          200: z.array(z.custom<typeof programs.$inferSelect>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/programs',
        input: insertProgramSchema.omit({ id: true }),
        responses: {
          201: z.custom<typeof programs.$inferSelect>(),
        },
      },
    },
    batches: {
      list: {
        method: 'GET' as const,
        path: '/api/batches',
        input: z.object({ programId: z.coerce.number().optional() }).optional(),
        responses: {
          200: z.array(z.custom<typeof batches.$inferSelect>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/batches',
        input: insertBatchSchema.omit({ id: true }),
        responses: {
          201: z.custom<typeof batches.$inferSelect>(),
        },
      },
    },
    cities: {
      list: {
        method: 'GET' as const,
        path: '/api/cities',
        responses: {
          200: z.array(z.custom<typeof cities.$inferSelect>()),
        },
      },
      create: {
        method: 'POST' as const,
        path: '/api/cities',
        input: insertCitySchema.omit({ id: true }),
        responses: {
          201: z.custom<typeof cities.$inferSelect>(),
        },
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
