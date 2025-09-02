import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertSymptomSchema,
  insertMedicineSchema,
  insertMedicineIntakeSchema,
  insertReportSchema,
  insertUserSettingsSchema,
} from "@shared/schema";
import { ZodError } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User settings routes
  app.get('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.getUserSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settingsData = insertUserSettingsSchema.parse({ ...req.body, userId });
      const settings = await storage.upsertUserSettings(settingsData);
      res.json(settings);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      } else {
        console.error("Error updating settings:", error);
        res.status(500).json({ message: "Failed to update settings" });
      }
    }
  });

  // Symptom routes
  app.post('/api/symptoms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const symptomData = insertSymptomSchema.parse({ ...req.body, userId });
      const symptom = await storage.createSymptom(symptomData);
      res.json(symptom);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid symptom data", errors: error.errors });
      } else {
        console.error("Error creating symptom:", error);
        res.status(500).json({ message: "Failed to create symptom" });
      }
    }
  });

  app.get('/api/symptoms', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
      const symptoms = await storage.getUserSymptoms(userId, limit);
      res.json(symptoms);
    } catch (error) {
      console.error("Error fetching symptoms:", error);
      res.status(500).json({ message: "Failed to fetch symptoms" });
    }
  });

  app.get('/api/symptoms/range', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return res.status(400).json({ message: "Start date and end date are required" });
      }
      
      const symptoms = await storage.getSymptomsByDateRange(
        userId,
        new Date(startDate),
        new Date(endDate)
      );
      res.json(symptoms);
    } catch (error) {
      console.error("Error fetching symptoms by date range:", error);
      res.status(500).json({ message: "Failed to fetch symptoms" });
    }
  });

  // Medicine routes
  app.post('/api/medicines', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const medicineData = insertMedicineSchema.parse({ ...req.body, userId });
      const medicine = await storage.createMedicine(medicineData);
      res.json(medicine);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid medicine data", errors: error.errors });
      } else {
        console.error("Error creating medicine:", error);
        res.status(500).json({ message: "Failed to create medicine" });
      }
    }
  });

  app.get('/api/medicines', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const medicines = await storage.getUserMedicines(userId);
      res.json(medicines);
    } catch (error) {
      console.error("Error fetching medicines:", error);
      res.status(500).json({ message: "Failed to fetch medicines" });
    }
  });

  app.get('/api/medicines/active', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const medicines = await storage.getActiveMedicines(userId);
      res.json(medicines);
    } catch (error) {
      console.error("Error fetching active medicines:", error);
      res.status(500).json({ message: "Failed to fetch active medicines" });
    }
  });

  app.patch('/api/medicines/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const medicineData = req.body;
      const medicine = await storage.updateMedicine(id, medicineData);
      res.json(medicine);
    } catch (error) {
      console.error("Error updating medicine:", error);
      res.status(500).json({ message: "Failed to update medicine" });
    }
  });

  // Medicine intake routes
  app.get('/api/medicine-intakes/today', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const intakes = await storage.getTodaysMedicineIntakes(userId);
      res.json(intakes);
    } catch (error) {
      console.error("Error fetching today's medicine intakes:", error);
      res.status(500).json({ message: "Failed to fetch medicine intakes" });
    }
  });

  app.post('/api/medicine-intakes', isAuthenticated, async (req: any, res) => {
    try {
      const intakeData = insertMedicineIntakeSchema.parse(req.body);
      const intake = await storage.createMedicineIntake(intakeData);
      res.json(intake);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid intake data", errors: error.errors });
      } else {
        console.error("Error creating medicine intake:", error);
        res.status(500).json({ message: "Failed to create medicine intake" });
      }
    }
  });

  app.patch('/api/medicine-intakes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const intakeData = req.body;
      const intake = await storage.updateMedicineIntake(id, intakeData);
      res.json(intake);
    } catch (error) {
      console.error("Error updating medicine intake:", error);
      res.status(500).json({ message: "Failed to update medicine intake" });
    }
  });

  // Report routes
  app.post('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reportData = insertReportSchema.parse({ ...req.body, userId });
      const report = await storage.createReport(reportData);
      res.json(report);
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({ message: "Invalid report data", errors: error.errors });
      } else {
        console.error("Error creating report:", error);
        res.status(500).json({ message: "Failed to create report" });
      }
    }
  });

  app.get('/api/reports', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reports = await storage.getUserReports(userId);
      res.json(reports);
    } catch (error) {
      console.error("Error fetching reports:", error);
      res.status(500).json({ message: "Failed to fetch reports" });
    }
  });

  app.delete('/api/reports/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      await storage.deleteReport(id, userId);
      res.json({ message: "Report deleted successfully" });
    } catch (error) {
      console.error("Error deleting report:", error);
      res.status(500).json({ message: "Failed to delete report" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Get basic stats
      const [symptoms, medicines, reports] = await Promise.all([
        storage.getUserSymptoms(userId),
        storage.getActiveMedicines(userId),
        storage.getUserReports(userId),
      ]);

      // Calculate days tracked (unique dates from symptoms)
      const uniqueDates = new Set(
        symptoms.map(s => s.timestamp?.toDateString()).filter(Boolean)
      );

      const stats = {
        daysTracked: uniqueDates.size,
        activeMedicines: medicines.length,
        reportsUploaded: reports.length,
        symptomEntries: symptoms.length,
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
