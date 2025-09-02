import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Symptom entries table
export const symptoms = pgTable("symptoms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  wellness: varchar("wellness").notNull(), // 'good', 'mental', 'physical', 'both'
  primarySymptom: varchar("primary_symptom"),
  severity: integer("severity"), // 1-10 scale
  notes: text("notes"),
  tags: text("tags").array(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Medicine tracking table
export const medicines = pgTable("medicines", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: varchar("name").notNull(),
  dosage: varchar("dosage").notNull(),
  frequency: varchar("frequency").notNull(), // e.g., "2x/day", "once daily"
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date"),
  reminderTimes: text("reminder_times").array(), // e.g., ["08:00", "20:00"]
  isActive: boolean("is_active").default(true),
});

// Medicine intake tracking
export const medicineIntakes = pgTable("medicine_intakes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  medicineId: varchar("medicine_id").notNull().references(() => medicines.id),
  scheduledTime: timestamp("scheduled_time").notNull(),
  takenTime: timestamp("taken_time"),
  isTaken: boolean("is_taken").default(false),
  notes: text("notes"),
});

// Medical reports and files
export const reports = pgTable("reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  filename: varchar("filename").notNull(),
  originalFilename: varchar("original_filename").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  googleDriveFileId: varchar("google_drive_file_id"),
  aiSummary: text("ai_summary"),
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// User preferences and settings
export const userSettings = pgTable("user_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  theme: varchar("theme").default("light"), // 'light' or 'dark'
  reminderEnabled: boolean("reminder_enabled").default(true),
  dataRetentionDays: integer("data_retention_days").default(365),
});

// Relations
export const userRelations = relations(users, ({ many, one }) => ({
  symptoms: many(symptoms),
  medicines: many(medicines),
  reports: many(reports),
  settings: one(userSettings),
}));

export const symptomRelations = relations(symptoms, ({ one }) => ({
  user: one(users, {
    fields: [symptoms.userId],
    references: [users.id],
  }),
}));

export const medicineRelations = relations(medicines, ({ one, many }) => ({
  user: one(users, {
    fields: [medicines.userId],
    references: [users.id],
  }),
  intakes: many(medicineIntakes),
}));

export const medicineIntakeRelations = relations(medicineIntakes, ({ one }) => ({
  medicine: one(medicines, {
    fields: [medicineIntakes.medicineId],
    references: [medicines.id],
  }),
}));

export const reportRelations = relations(reports, ({ one }) => ({
  user: one(users, {
    fields: [reports.userId],
    references: [users.id],
  }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, {
    fields: [userSettings.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertSymptomSchema = createInsertSchema(symptoms).omit({ id: true, timestamp: true });
export const insertMedicineSchema = createInsertSchema(medicines).omit({ id: true });
export const insertMedicineIntakeSchema = createInsertSchema(medicineIntakes).omit({ id: true });
export const insertReportSchema = createInsertSchema(reports).omit({ id: true, uploadedAt: true });
export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({ id: true });

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertSymptom = z.infer<typeof insertSymptomSchema>;
export type Symptom = typeof symptoms.$inferSelect;
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;
export type Medicine = typeof medicines.$inferSelect;
export type InsertMedicineIntake = z.infer<typeof insertMedicineIntakeSchema>;
export type MedicineIntake = typeof medicineIntakes.$inferSelect;
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reports.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettings.$inferSelect;
