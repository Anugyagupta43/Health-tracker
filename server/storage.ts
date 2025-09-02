import {
  users,
  symptoms,
  medicines,
  medicineIntakes,
  reports,
  userSettings,
  type User,
  type UpsertUser,
  type Symptom,
  type InsertSymptom,
  type Medicine,
  type InsertMedicine,
  type MedicineIntake,
  type InsertMedicineIntake,
  type Report,
  type InsertReport,
  type UserSettings,
  type InsertUserSettings,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User settings
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
  
  // Symptom operations
  createSymptom(symptom: InsertSymptom): Promise<Symptom>;
  getUserSymptoms(userId: string, limit?: number): Promise<Symptom[]>;
  getSymptomsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Symptom[]>;
  
  // Medicine operations
  createMedicine(medicine: InsertMedicine): Promise<Medicine>;
  getUserMedicines(userId: string): Promise<Medicine[]>;
  getActiveMedicines(userId: string): Promise<Medicine[]>;
  updateMedicine(id: string, medicine: Partial<InsertMedicine>): Promise<Medicine>;
  
  // Medicine intake operations
  createMedicineIntake(intake: InsertMedicineIntake): Promise<MedicineIntake>;
  getTodaysMedicineIntakes(userId: string): Promise<(MedicineIntake & { medicine: Medicine })[]>;
  updateMedicineIntake(id: string, intake: Partial<InsertMedicineIntake>): Promise<MedicineIntake>;
  
  // Report operations
  createReport(report: InsertReport): Promise<Report>;
  getUserReports(userId: string): Promise<Report[]>;
  deleteReport(id: string, userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations (mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User settings
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    return settings;
  }

  async upsertUserSettings(settingsData: InsertUserSettings): Promise<UserSettings> {
    const [settings] = await db
      .insert(userSettings)
      .values(settingsData)
      .onConflictDoUpdate({
        target: userSettings.userId,
        set: settingsData,
      })
      .returning();
    return settings;
  }

  // Symptom operations
  async createSymptom(symptom: InsertSymptom): Promise<Symptom> {
    const [newSymptom] = await db.insert(symptoms).values(symptom).returning();
    return newSymptom;
  }

  async getUserSymptoms(userId: string, limit: number = 50): Promise<Symptom[]> {
    return await db
      .select()
      .from(symptoms)
      .where(eq(symptoms.userId, userId))
      .orderBy(desc(symptoms.timestamp))
      .limit(limit);
  }

  async getSymptomsByDateRange(userId: string, startDate: Date, endDate: Date): Promise<Symptom[]> {
    return await db
      .select()
      .from(symptoms)
      .where(
        and(
          eq(symptoms.userId, userId),
          gte(symptoms.timestamp, startDate),
          lte(symptoms.timestamp, endDate)
        )
      )
      .orderBy(desc(symptoms.timestamp));
  }

  // Medicine operations
  async createMedicine(medicine: InsertMedicine): Promise<Medicine> {
    const [newMedicine] = await db.insert(medicines).values(medicine).returning();
    return newMedicine;
  }

  async getUserMedicines(userId: string): Promise<Medicine[]> {
    return await db
      .select()
      .from(medicines)
      .where(eq(medicines.userId, userId))
      .orderBy(desc(medicines.startDate));
  }

  async getActiveMedicines(userId: string): Promise<Medicine[]> {
    return await db
      .select()
      .from(medicines)
      .where(and(eq(medicines.userId, userId), eq(medicines.isActive, true)))
      .orderBy(desc(medicines.startDate));
  }

  async updateMedicine(id: string, medicineData: Partial<InsertMedicine>): Promise<Medicine> {
    const [medicine] = await db
      .update(medicines)
      .set(medicineData)
      .where(eq(medicines.id, id))
      .returning();
    return medicine;
  }

  // Medicine intake operations
  async createMedicineIntake(intake: InsertMedicineIntake): Promise<MedicineIntake> {
    const [newIntake] = await db.insert(medicineIntakes).values(intake).returning();
    return newIntake;
  }

  async getTodaysMedicineIntakes(userId: string): Promise<(MedicineIntake & { medicine: Medicine })[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await db
      .select({
        id: medicineIntakes.id,
        medicineId: medicineIntakes.medicineId,
        scheduledTime: medicineIntakes.scheduledTime,
        takenTime: medicineIntakes.takenTime,
        isTaken: medicineIntakes.isTaken,
        notes: medicineIntakes.notes,
        medicine: medicines,
      })
      .from(medicineIntakes)
      .innerJoin(medicines, eq(medicineIntakes.medicineId, medicines.id))
      .where(
        and(
          eq(medicines.userId, userId),
          gte(medicineIntakes.scheduledTime, today),
          lte(medicineIntakes.scheduledTime, tomorrow)
        )
      )
      .orderBy(medicineIntakes.scheduledTime);
  }

  async updateMedicineIntake(id: string, intakeData: Partial<InsertMedicineIntake>): Promise<MedicineIntake> {
    const [intake] = await db
      .update(medicineIntakes)
      .set(intakeData)
      .where(eq(medicineIntakes.id, id))
      .returning();
    return intake;
  }

  // Report operations
  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    return newReport;
  }

  async getUserReports(userId: string): Promise<Report[]> {
    return await db
      .select()
      .from(reports)
      .where(eq(reports.userId, userId))
      .orderBy(desc(reports.uploadedAt));
  }

  async deleteReport(id: string, userId: string): Promise<void> {
    await db
      .delete(reports)
      .where(and(eq(reports.id, id), eq(reports.userId, userId)));
  }
}

export const storage = new DatabaseStorage();
