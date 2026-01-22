import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // === DASHBOARD ===
  app.get(api.dashboard.stats.path, async (_req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  // === STUDENTS ===
  app.get(api.students.list.path, async (req, res) => {
    const input = api.students.list.input?.parse(req.query);
    const students = await storage.getStudents(input);
    res.json(students);
  });

  app.get(api.students.get.path, async (req, res) => {
    const student = await storage.getStudent(Number(req.params.id));
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  });

  app.post(api.students.create.path, async (req, res) => {
    try {
      const input = api.students.create.input.parse(req.body);
      const student = await storage.createStudent(input);
      res.status(201).json(student);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.students.update.path, async (req, res) => {
    const input = api.students.update.input.parse(req.body);
    const student = await storage.updateStudent(Number(req.params.id), input);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  });

  // === ATTENDANCE ===
  app.post(api.attendance.mark.path, async (req, res) => {
    try {
      const input = api.attendance.mark.input.parse(req.body);
      const entry = await storage.markAttendance(input);
      res.status(201).json(entry);
    } catch (err) {
      // Handle unique constraint violation manually or via generic error handler
      res.status(400).json({ message: "Error marking attendance" });
    }
  });

  app.get(api.attendance.list.path, async (req, res) => {
    const input = api.attendance.list.input.parse(req.query);
    const list = await storage.getAttendance(input.batchId, input.date);
    res.json(list);
  });

  // === ASSESSMENTS ===
  app.post(api.assessments.create.path, async (req, res) => {
    const input = api.assessments.create.input.parse(req.body);
    const assessment = await storage.createAssessment(input);
    res.status(201).json(assessment);
  });

  app.get(api.assessments.list.path, async (req, res) => {
    const input = api.assessments.list.input.parse(req.query);
    const list = await storage.getAssessments(input.batchId);
    res.json(list);
  });

  app.post(api.assessments.recordMarks.path, async (req, res) => {
    const input = api.assessments.recordMarks.input.parse(req.body);
    const record = await storage.recordStudentAssessment(input);
    res.status(201).json(record);
  });

  // === PAYMENTS ===
  app.post(api.payments.create.path, async (req, res) => {
    const input = api.payments.create.input.parse(req.body);
    const payment = await storage.createPayment(input);
    res.status(201).json(payment);
  });

  app.get(api.payments.list.path, async (req, res) => {
    const input = api.payments.list.input?.parse(req.query);
    const list = await storage.getPayments(input);
    res.json(list);
  });

  // === MASTERS ===
  app.get(api.masters.programs.list.path, async (_req, res) => {
    const list = await storage.getPrograms();
    res.json(list);
  });

  app.post(api.masters.programs.create.path, async (req, res) => {
    const input = api.masters.programs.create.input.parse(req.body);
    const program = await storage.createProgram(input);
    res.status(201).json(program);
  });

  app.get(api.masters.batches.list.path, async (req, res) => {
    const input = api.masters.batches.list.input?.parse(req.query);
    const list = await storage.getBatches(input?.programId);
    res.json(list);
  });

  app.post(api.masters.batches.create.path, async (req, res) => {
    const input = api.masters.batches.create.input.parse(req.body);
    const batch = await storage.createBatch(input);
    res.status(201).json(batch);
  });

  app.get(api.masters.cities.list.path, async (_req, res) => {
    const list = await storage.getCities();
    res.json(list);
  });

  app.post(api.masters.cities.create.path, async (req, res) => {
    const input = api.masters.cities.create.input.parse(req.body);
    const city = await storage.createCity(input);
    res.status(201).json(city);
  });

  return httpServer;
}
