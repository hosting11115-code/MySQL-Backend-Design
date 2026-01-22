import { db, poolConnection } from "../db/connection";
import { programs, batches, cities, students, attendance, assessments } from "../db/schema";
import { format, addDays, subDays } from "date-fns";

async function seed() {
  console.log("Seeding database...");

  try {
    // 1. Cities
    console.log("Creating Cities...");
    const [city1] = await db.insert(cities).values({ name: "New York", state: "NY" }).$returningId();
    const [city2] = await db.insert(cities).values({ name: "San Francisco", state: "CA" }).$returningId();

    // 2. Programs
    console.log("Creating Programs...");
    const [prog1] = await db.insert(programs).values({ 
      name: "Full Stack Web Development", 
      durationMonths: 6, 
      baseFee: "5000.00" 
    }).$returningId();
    
    const [prog2] = await db.insert(programs).values({ 
      name: "Data Science Bootcamp", 
      durationMonths: 4, 
      baseFee: "4000.00" 
    }).$returningId();

    // 3. Batches
    console.log("Creating Batches...");
    const [batch1] = await db.insert(batches).values({
      programId: prog1.id,
      name: "FS-2024-01",
      startDate: new Date(),
      endDate: addDays(new Date(), 180),
      capacity: 30
    }).$returningId();

    // 4. Students
    console.log("Creating Students...");
    const [student1] = await db.insert(students).values({
      name: "Alice Johnson",
      email: "alice@example.com",
      phone: "555-0101",
      cityId: city1.id,
      programId: prog1.id,
      batchId: batch1.id,
      status: "Active",
      joinedAt: new Date()
    }).$returningId();

    const [student2] = await db.insert(students).values({
      name: "Bob Smith",
      email: "bob@example.com",
      phone: "555-0102",
      cityId: city2.id,
      programId: prog1.id,
      batchId: batch1.id,
      status: "Active",
      joinedAt: new Date()
    }).$returningId();

    // 5. Attendance (Sample)
    console.log("Marking Attendance...");
    await db.insert(attendance).values({
      studentId: student1.id,
      batchId: batch1.id,
      date: new Date(),
      status: "Present"
    });

    console.log("Seeding complete!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    await poolConnection.end();
  }
}

seed();
