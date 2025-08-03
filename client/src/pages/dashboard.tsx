import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Wallet, ArrowDown, Clock, Plus, Receipt, CreditCard } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { Skeleton } from "@/components/ui/skeleton";
import type { CompanySettings, ExpenseWithDetails, EmployeeWithDues } from "@shared/schema";

export default function Dashboard() {
  const { data: companySettings, isLoading: settingsLoading } = useQuery<CompanySettings>({
    queryKey: ["/api/company-settings"],
  });

  const { data: expenses, isLoading: expensesLoading } = useQuery<ExpenseWithDetails[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: employeesWithDues, isLoading: duesLoading } = useQuery<EmployeeWithDues[]>({
    queryKey: ["/api/reports/employees-with-dues"],
  });

  const { data: expensesByCategory, isLoading: categoryLoading } = useQuery<{ categoryName: string; total: string; categoryId: string }[]>({
    queryKey: ["/api/reports/expenses-by-category"],
  });

  // Calculate monthly expenses
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlyExpenses = expenses?.filter(expense => {
    const expenseDate = new Date(expense.date);
    return expenseDate.getMonth() === currentMonth && expenseDate.getFullYear() === currentYear;
  }) || [];

  const totalMonthlyExpenses = monthlyExpenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

  const totalPendingReimbursements = employeesWithDues?.reduce((sum, employee) => sum + parseFloat(employee.pendingAmount), 0) || 0;

  // Recent activities (last 5 expenses)
  const recentActivities = expenses?.slice(0, 5) || [];

  // Top expense categories
  const topCategories = expensesByCategory?.slice(0, 4) || [];

  // Top employees with dues
  const topEmployeeDues = employeesWithDues?.filter(emp => parseFloat(emp.pendingAmount) > 0).slice(0, 4) || [];

  if (settingsLoading || expensesLoading || duesLoading || categoryLoading) {
    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Cash Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Cash Balance</p>
                <p className="text-3xl font-bold text-success">
                  {companySettings ? formatCurrency(companySettings.cashBalance) : "₹0"}
                </p>
              </div>
              <div className="w-12 h-12 bg-success bg-opacity-10 rounded-lg flex items-center justify-center">
                <Wallet className="text-success text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Month Expenses</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(totalMonthlyExpenses)}
                </p>
              </div>
              <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
                <ArrowDown className="text-red-500 text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Reimbursements</p>
                <p className="text-3xl font-bold text-warning">
                  {formatCurrency(totalPendingReimbursements)}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-50 rounded-lg flex items-center justify-center">
                <Clock className="text-warning text-xl" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card className="mb-8">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
        </div>
        <CardContent className="p-6">
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-b-0">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center mr-4">
                    {activity.payeeType === "bank" ? (
                      <CreditCard className="text-blue-500" />
                    ) : (
                      <Receipt className="text-primary" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {activity.description} - {activity.employee?.name || "Direct Payment"}
                    </p>
                    <p className="text-sm text-gray-600">
                      {activity.category.name} • {new Date(activity.date).toLocaleDateString("en-IN")}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">{formatCurrency(activity.amount)}</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    activity.reimbursementStatus === "paid" 
                      ? "bg-success bg-opacity-20 text-success"
                      : activity.reimbursementStatus === "approved"
                      ? "bg-blue-100 text-blue-800"
                      : activity.payeeType === "bank"
                      ? "bg-success bg-opacity-20 text-success"
                      : "bg-warning bg-opacity-20 text-warning"
                  }`}>
                    {activity.payeeType === "bank" 
                      ? "Paid" 
                      : activity.reimbursementStatus === "paid"
                      ? "Paid"
                      : activity.reimbursementStatus === "approved"
                      ? "Approved"
                      : "Pending"
                    }
                  </span>
                </div>
              </div>
            ))}
            {recentActivities.length === 0 && (
              <p className="text-center text-gray-500 py-8">No recent activities</p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Top Expense Categories</h4>
            <div className="space-y-3">
              {topCategories.map((category) => (
                <div key={category.categoryId} className="flex items-center justify-between">
                  <span className="text-gray-600">{category.categoryName}</span>
                  <span className="font-medium">{formatCurrency(category.total)}</span>
                </div>
              ))}
              {topCategories.length === 0 && (
                <p className="text-center text-gray-500 py-4">No expenses yet</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h4 className="font-semibold text-gray-900 mb-4">Employee Dues</h4>
            <div className="space-y-3">
              {topEmployeeDues.map((employee) => (
                <div key={employee.id} className="flex items-center justify-between">
                  <span className="text-gray-600">{employee.name}</span>
                  <span className="font-medium text-warning">{formatCurrency(employee.pendingAmount)}</span>
                </div>
              ))}
              {topEmployeeDues.length === 0 && (
                <p className="text-center text-gray-500 py-4">No pending dues</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
