import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  department: text("department").notNull(),
  position: text("position"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  description: text("description"),
  icon: text("icon").default("fas fa-tag"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const fundAdditions = pgTable("fund_additions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  investorName: text("investor_name").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  date: timestamp("date").notNull(),
  comments: text("comments"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  description: text("description").notNull(),
  categoryId: varchar("category_id").notNull().references(() => categories.id),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  payeeType: text("payee_type").notNull(), // 'bank' or 'employee'
  payeeId: varchar("payee_id"), // employee id if payeeType is 'employee'
  reimbursementStatus: text("reimbursement_status").default("pending"), // 'pending', 'approved', 'paid'
  receiptPath: text("receipt_path"),
  receiptFileName: text("receipt_file_name"),
  comments: text("comments"),
  date: timestamp("date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const companySettings = pgTable("company_settings", {
  id: varchar("id").primaryKey().default("main"),
  cashBalance: decimal("cash_balance", { precision: 12, scale: 2 }).default("0").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Insert schemas
export const insertEmployeeSchema = createInsertSchema(employees).omit({ id: true, createdAt: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true, createdAt: true });
export const insertFundAdditionSchema = createInsertSchema(fundAdditions).omit({ id: true, createdAt: true });
export const insertExpenseSchema = createInsertSchema(expenses).omit({ id: true, createdAt: true, date: true });
export const insertCompanySettingsSchema = createInsertSchema(companySettings).omit({ id: true, updatedAt: true });

// Types
export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type FundAddition = typeof fundAdditions.$inferSelect;
export type InsertFundAddition = z.infer<typeof insertFundAdditionSchema>;

export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;

export type CompanySettings = typeof companySettings.$inferSelect;
export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;

// Extended types for frontend
export type ExpenseWithDetails = Expense & {
  category: Category;
  employee?: Employee;
};

export type EmployeeWithDues = Employee & {
  pendingAmount: string;
};
