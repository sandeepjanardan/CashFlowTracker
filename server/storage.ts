import { type Employee, type InsertEmployee, type Category, type InsertCategory, type FundAddition, type InsertFundAddition, type Expense, type InsertExpense, type CompanySettings, type ExpenseWithDetails, type EmployeeWithDues } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Employee methods
  getEmployees(): Promise<Employee[]>;
  getEmployee(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, employee: Partial<InsertEmployee>): Promise<Employee | undefined>;
  deleteEmployee(id: string): Promise<boolean>;

  // Category methods
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;

  // Fund addition methods
  getFundAdditions(): Promise<FundAddition[]>;
  createFundAddition(fundAddition: InsertFundAddition): Promise<FundAddition>;

  // Expense methods
  getExpenses(): Promise<ExpenseWithDetails[]>;
  getExpense(id: string): Promise<ExpenseWithDetails | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<boolean>;

  // Company settings
  getCompanySettings(): Promise<CompanySettings>;
  updateCompanySettings(settings: Partial<CompanySettings>): Promise<CompanySettings>;

  // Reports
  getEmployeesWithDues(): Promise<EmployeeWithDues[]>;
  getExpensesByCategory(startDate?: Date, endDate?: Date): Promise<{ categoryName: string; total: string; categoryId: string }[]>;
  getExpensesByMonth(year: number, month: number): Promise<ExpenseWithDetails[]>;
  getExpensesByYear(year: number): Promise<ExpenseWithDetails[]>;
}

export class MemStorage implements IStorage {
  private employees: Map<string, Employee> = new Map();
  private categories: Map<string, Category> = new Map();
  private fundAdditions: Map<string, FundAddition> = new Map();
  private expenses: Map<string, Expense> = new Map();
  private companySettings: CompanySettings;

  constructor() {
    this.companySettings = {
      id: "main",
      cashBalance: "0",
      updatedAt: new Date(),
    };

    // Initialize default categories
    this.initializeDefaultCategories();
  }

  private initializeDefaultCategories() {
    const defaultCategories = [
      { name: "Transport", description: "Travel & Vehicle expenses", icon: "fas fa-car" },
      { name: "Food", description: "Meals & refreshments", icon: "fas fa-utensils" },
      { name: "Components", description: "Hardware & supplies", icon: "fas fa-microchip" },
      { name: "R&D", description: "Research & Development", icon: "fas fa-flask" },
      { name: "Assets", description: "Equipment & tools", icon: "fas fa-laptop" },
      { name: "Salary", description: "Employee compensation", icon: "fas fa-money-bill" },
    ];

    defaultCategories.forEach((cat) => {
      const id = randomUUID();
      const category: Category = {
        id,
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        createdAt: new Date(),
      };
      this.categories.set(id, category);
    });
  }

  // Employee methods
  async getEmployees(): Promise<Employee[]> {
    return Array.from(this.employees.values());
  }

  async getEmployee(id: string): Promise<Employee | undefined> {
    return this.employees.get(id);
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const id = randomUUID();
    const employee: Employee = {
      ...insertEmployee,
      id,
      createdAt: new Date(),
    };
    this.employees.set(id, employee);
    return employee;
  }

  async updateEmployee(id: string, updateData: Partial<InsertEmployee>): Promise<Employee | undefined> {
    const employee = this.employees.get(id);
    if (!employee) return undefined;

    const updated: Employee = { ...employee, ...updateData };
    this.employees.set(id, updated);
    return updated;
  }

  async deleteEmployee(id: string): Promise<boolean> {
    return this.employees.delete(id);
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }

  async getCategory(id: string): Promise<Category | undefined> {
    return this.categories.get(id);
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const id = randomUUID();
    const category: Category = {
      ...insertCategory,
      id,
      createdAt: new Date(),
    };
    this.categories.set(id, category);
    return category;
  }

  async updateCategory(id: string, updateData: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;

    const updated: Category = { ...category, ...updateData };
    this.categories.set(id, updated);
    return updated;
  }

  async deleteCategory(id: string): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Fund addition methods
  async getFundAdditions(): Promise<FundAddition[]> {
    return Array.from(this.fundAdditions.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createFundAddition(insertFundAddition: InsertFundAddition): Promise<FundAddition> {
    const id = randomUUID();
    const fundAddition: FundAddition = {
      ...insertFundAddition,
      id,
      createdAt: new Date(),
    };
    this.fundAdditions.set(id, fundAddition);

    // Update cash balance
    const currentBalance = parseFloat(this.companySettings.cashBalance);
    const additionalAmount = parseFloat(fundAddition.amount);
    this.companySettings.cashBalance = (currentBalance + additionalAmount).toString();
    this.companySettings.updatedAt = new Date();

    return fundAddition;
  }

  // Expense methods
  async getExpenses(): Promise<ExpenseWithDetails[]> {
    const expenses = Array.from(this.expenses.values());
    const result: ExpenseWithDetails[] = [];

    for (const expense of expenses) {
      const category = this.categories.get(expense.categoryId);
      let employee: Employee | undefined;
      
      if (expense.payeeType === "employee" && expense.payeeId) {
        employee = this.employees.get(expense.payeeId);
      }

      if (category) {
        result.push({
          ...expense,
          category,
          employee,
        });
      }
    }

    return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async getExpense(id: string): Promise<ExpenseWithDetails | undefined> {
    const expense = this.expenses.get(id);
    if (!expense) return undefined;

    const category = this.categories.get(expense.categoryId);
    if (!category) return undefined;

    let employee: Employee | undefined;
    if (expense.payeeType === "employee" && expense.payeeId) {
      employee = this.employees.get(expense.payeeId);
    }

    return {
      ...expense,
      category,
      employee,
    };
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = {
      ...insertExpense,
      id,
      date: new Date(),
      createdAt: new Date(),
    };
    this.expenses.set(id, expense);

    // Update cash balance (subtract expense)
    const currentBalance = parseFloat(this.companySettings.cashBalance);
    const expenseAmount = parseFloat(expense.amount);
    this.companySettings.cashBalance = (currentBalance - expenseAmount).toString();
    this.companySettings.updatedAt = new Date();

    return expense;
  }

  async updateExpense(id: string, updateData: Partial<InsertExpense>): Promise<Expense | undefined> {
    const expense = this.expenses.get(id);
    if (!expense) return undefined;

    const updated: Expense = { ...expense, ...updateData };
    this.expenses.set(id, updated);
    return updated;
  }

  async deleteExpense(id: string): Promise<boolean> {
    const expense = this.expenses.get(id);
    if (expense) {
      // Restore cash balance
      const currentBalance = parseFloat(this.companySettings.cashBalance);
      const expenseAmount = parseFloat(expense.amount);
      this.companySettings.cashBalance = (currentBalance + expenseAmount).toString();
      this.companySettings.updatedAt = new Date();
    }
    return this.expenses.delete(id);
  }

  // Company settings
  async getCompanySettings(): Promise<CompanySettings> {
    return this.companySettings;
  }

  async updateCompanySettings(settings: Partial<CompanySettings>): Promise<CompanySettings> {
    this.companySettings = {
      ...this.companySettings,
      ...settings,
      updatedAt: new Date(),
    };
    return this.companySettings;
  }

  // Reports
  async getEmployeesWithDues(): Promise<EmployeeWithDues[]> {
    const employees = Array.from(this.employees.values());
    const expenses = Array.from(this.expenses.values());

    return employees.map((employee) => {
      const pendingExpenses = expenses.filter(
        (expense) =>
          expense.payeeType === "employee" &&
          expense.payeeId === employee.id &&
          expense.reimbursementStatus === "pending"
      );

      const pendingAmount = pendingExpenses
        .reduce((sum, expense) => sum + parseFloat(expense.amount), 0)
        .toString();

      return {
        ...employee,
        pendingAmount,
      };
    });
  }

  async getExpensesByCategory(startDate?: Date, endDate?: Date): Promise<{ categoryName: string; total: string; categoryId: string }[]> {
    let expenses = Array.from(this.expenses.values());

    if (startDate || endDate) {
      expenses = expenses.filter((expense) => {
        const expenseDate = new Date(expense.date);
        if (startDate && expenseDate < startDate) return false;
        if (endDate && expenseDate > endDate) return false;
        return true;
      });
    }

    const categoryTotals = new Map<string, number>();

    expenses.forEach((expense) => {
      const current = categoryTotals.get(expense.categoryId) || 0;
      categoryTotals.set(expense.categoryId, current + parseFloat(expense.amount));
    });

    const result: { categoryName: string; total: string; categoryId: string }[] = [];

    categoryTotals.forEach((total, categoryId) => {
      const category = this.categories.get(categoryId);
      if (category) {
        result.push({
          categoryName: category.name,
          total: total.toString(),
          categoryId,
        });
      }
    });

    return result.sort((a, b) => parseFloat(b.total) - parseFloat(a.total));
  }

  async getExpensesByMonth(year: number, month: number): Promise<ExpenseWithDetails[]> {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const expenses = await this.getExpenses();
    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= startDate && expenseDate <= endDate;
    });
  }

  async getExpensesByYear(year: number): Promise<ExpenseWithDetails[]> {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);

    const expenses = await this.getExpenses();
    return expenses.filter((expense) => {
      const expenseDate = new Date(expense.date);
      return expenseDate >= startDate && expenseDate <= endDate;
    });
  }
}

export const storage = new MemStorage();
