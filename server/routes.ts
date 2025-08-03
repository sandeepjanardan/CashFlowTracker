import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEmployeeSchema, insertCategorySchema, insertFundAdditionSchema, insertExpenseSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";
import ExcelJS from "exceljs";

// Setup file upload
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only .png, .jpg, .jpeg and .pdf files are allowed!"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Employee routes
  app.get("/api/employees", async (req, res) => {
    try {
      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  });

  app.get("/api/employees/:id", async (req, res) => {
    try {
      const employee = await storage.getEmployee(req.params.id);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employee" });
    }
  });

  app.post("/api/employees", async (req, res) => {
    try {
      const result = insertEmployeeSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid employee data", errors: result.error.errors });
      }

      const employee = await storage.createEmployee(result.data);
      res.status(201).json(employee);
    } catch (error) {
      res.status(500).json({ message: "Failed to create employee" });
    }
  });

  app.put("/api/employees/:id", async (req, res) => {
    try {
      const result = insertEmployeeSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid employee data", errors: result.error.errors });
      }

      const employee = await storage.updateEmployee(req.params.id, result.data);
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }
      res.json(employee);
    } catch (error) {
      res.status(500).json({ message: "Failed to update employee" });
    }
  });

  app.delete("/api/employees/:id", async (req, res) => {
    try {
      const success = await storage.deleteEmployee(req.params.id);
      if (!success) {
        return res.status(404).json({ message: "Employee not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete employee" });
    }
  });

  // Category routes
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  app.post("/api/categories", async (req, res) => {
    try {
      const result = insertCategorySchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid category data", errors: result.error.errors });
      }

      const category = await storage.createCategory(result.data);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ message: "Failed to create category" });
    }
  });

  // Fund addition routes
  app.get("/api/fund-additions", async (req, res) => {
    try {
      const fundAdditions = await storage.getFundAdditions();
      res.json(fundAdditions);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fund additions" });
    }
  });

  app.post("/api/fund-additions", async (req, res) => {
    try {
      const result = insertFundAdditionSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid fund addition data", errors: result.error.errors });
      }

      const fundAddition = await storage.createFundAddition(result.data);
      res.status(201).json(fundAddition);
    } catch (error) {
      res.status(500).json({ message: "Failed to create fund addition" });
    }
  });

  // Expense routes
  app.get("/api/expenses", async (req, res) => {
    try {
      const expenses = await storage.getExpenses();
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.post("/api/expenses", upload.single("receipt"), async (req, res) => {
    try {
      const expenseData = {
        ...req.body,
        amount: req.body.amount.toString(),
        date: new Date(req.body.date || Date.now()),
      };

      const result = insertExpenseSchema.safeParse(expenseData);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid expense data", errors: result.error.errors });
      }

      let receiptPath = undefined;
      let receiptFileName = undefined;

      if (req.file) {
        receiptPath = req.file.path;
        receiptFileName = req.file.originalname;
      }

      const expense = await storage.createExpense({
        ...result.data,
        receiptPath,
        receiptFileName,
      });

      res.status(201).json(expense);
    } catch (error) {
      res.status(500).json({ message: "Failed to create expense" });
    }
  });

  app.put("/api/expenses/:id", async (req, res) => {
    try {
      const result = insertExpenseSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid expense data", errors: result.error.errors });
      }

      const expense = await storage.updateExpense(req.params.id, result.data);
      if (!expense) {
        return res.status(404).json({ message: "Expense not found" });
      }
      res.json(expense);
    } catch (error) {
      res.status(500).json({ message: "Failed to update expense" });
    }
  });

  // Company settings routes
  app.get("/api/company-settings", async (req, res) => {
    try {
      const settings = await storage.getCompanySettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch company settings" });
    }
  });

  // Reports routes
  app.get("/api/reports/employees-with-dues", async (req, res) => {
    try {
      const employeesWithDues = await storage.getEmployeesWithDues();
      res.json(employeesWithDues);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch employee dues" });
    }
  });

  app.get("/api/reports/expenses-by-category", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      const start = startDate ? new Date(startDate as string) : undefined;
      const end = endDate ? new Date(endDate as string) : undefined;

      const expensesByCategory = await storage.getExpensesByCategory(start, end);
      res.json(expensesByCategory);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses by category" });
    }
  });

  app.get("/api/reports/monthly-expenses/:year/:month", async (req, res) => {
    try {
      const year = parseInt(req.params.year);
      const month = parseInt(req.params.month);
      const expenses = await storage.getExpensesByMonth(year, month);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch monthly expenses" });
    }
  });

  // Excel export route
  app.post("/api/export/excel", async (req, res) => {
    try {
      const { startDate, endDate, category, employee, status } = req.body;

      let expenses = await storage.getExpenses();

      // Apply filters
      if (startDate) {
        const start = new Date(startDate);
        expenses = expenses.filter(exp => new Date(exp.date) >= start);
      }

      if (endDate) {
        const end = new Date(endDate);
        expenses = expenses.filter(exp => new Date(exp.date) <= end);
      }

      if (category) {
        expenses = expenses.filter(exp => exp.categoryId === category);
      }

      if (employee) {
        expenses = expenses.filter(exp => exp.payeeId === employee);
      }

      if (status) {
        expenses = expenses.filter(exp => exp.reimbursementStatus === status);
      }

      // Create Excel workbook
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Expenses");

      // Add headers
      worksheet.columns = [
        { header: "Date", key: "date", width: 15 },
        { header: "Description", key: "description", width: 30 },
        { header: "Category", key: "category", width: 15 },
        { header: "Amount (₹)", key: "amount", width: 15 },
        { header: "Payee Type", key: "payeeType", width: 15 },
        { header: "Employee", key: "employee", width: 20 },
        { header: "Status", key: "status", width: 15 },
        { header: "Comments", key: "comments", width: 30 },
        { header: "Receipt", key: "receipt", width: 20 },
      ];

      // Add data
      expenses.forEach(expense => {
        worksheet.addRow({
          date: new Date(expense.date).toLocaleDateString("en-IN"),
          description: expense.description,
          category: expense.category.name,
          amount: `₹${parseFloat(expense.amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`,
          payeeType: expense.payeeType === "bank" ? "Direct Payment" : "Employee",
          employee: expense.employee?.name || "-",
          status: expense.reimbursementStatus || "-",
          comments: expense.comments || "-",
          receipt: expense.receiptFileName || "No receipt",
        });
      });

      // Style the header
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFE3F2FD" },
      };

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
      res.setHeader("Content-Disposition", `attachment; filename="expenses-${new Date().toISOString().split('T')[0]}.xlsx"`);
      res.send(buffer);
    } catch (error) {
      res.status(500).json({ message: "Failed to generate Excel export" });
    }
  });

  // Serve uploaded files
  app.get("/api/uploads/:filename", (req, res) => {
    const filename = req.params.filename;
    const filePath = path.join(uploadsDir, filename);
    
    if (fs.existsSync(filePath)) {
      res.sendFile(filePath);
    } else {
      res.status(404).json({ message: "File not found" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
