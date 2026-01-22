import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

// Configuration for MySQL connection
// Uses environment variables with defaults or throws if critical ones are missing
const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
};

if (!dbConfig.host || !dbConfig.user || !dbConfig.database) {
  console.warn("Missing MySQL Database configuration. Please set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME.");
}

export const poolConnection = mysql.createPool(dbConfig);
export const db = drizzle(poolConnection, { schema, mode: "default" });
