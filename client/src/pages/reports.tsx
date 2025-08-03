import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { BarChart3, FileSpreadsheet } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { exportToExcel } from "@/lib/excel-export";
import { useToast } from "@/hooks/use-toast";
import type { EmployeeWithDues, Category } from "@shared/schema";

export default function Reports() {
  const [reportType, setReportType] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { toast } = useToast();

  const { data: employeesWithDues } = useQuery<EmployeeWithDues[]>({
    queryKey: ["/api/reports/employees-with-dues"],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: expensesByCategory } = useQuery<{ categoryName: string; total: string; categoryId: string }[]>({
    queryKey: ["/api/reports/expenses-by-category"],
  });

  const handleExport = async () => {
    try {
      const filters: any = {};
      
      if (reportType === "monthly") {
        const startDate = new Date(selectedYear, selectedMonth - 1, 1);
        const endDate = new Date(selectedYear, selectedMonth, 0);
        filters.startDate = startDate.toISOString();
        filters.endDate = endDate.toISOString();
      } else if (reportType === "yearly") {
        const startDate = new Date(selectedYear, 0, 1);
        const endDate = new Date(selectedYear, 11, 31);
        filters.startDate = startDate.toISOString();
        filters.endDate = endDate.toISOString();
      }

      if (selectedCategory !== "all") {
        filters.category = selectedCategory;
      }

      await exportToExcel(filters);
      toast({
        title: "Export Successful",
        description: "Your report has been exported to Excel.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your report.",
        variant: "destructive",
      });
    }
  };

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // Calculate totals
  const totalExpenses = expensesByCategory?.reduce((sum, cat) => sum + parseFloat(cat.total), 0) || 0;
  const totalPendingDues = employeesWithDues?.reduce((sum, emp) => sum + parseFloat(emp.pendingAmount), 0) || 0;

  // Filter employees with dues > 0
  const employeesWithPendingDues = employeesWithDues?.filter(emp => parseFloat(emp.pendingAmount) > 0) || [];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Reports & Analytics</h2>

      {/* Report Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">Monthly Summary</SelectItem>
                  <SelectItem value="yearly">Yearly Summary</SelectItem>
                  <SelectItem value="category">Category Report</SelectItem>
                  <SelectItem value="dues">Employee Dues</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {(reportType === "monthly" || reportType === "yearly") && (
              <>
                {reportType === "monthly" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
                    <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {months.map((month, index) => (
                          <SelectItem key={month} value={(index + 1).toString()}>
                            {month} {selectedYear}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                  <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((year) => (
                        <SelectItem key={year} value={year.toString()}>
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories?.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end">
              <Button className="w-full">
                <BarChart3 className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {months[selectedMonth - 1]} {selectedYear} - Category Breakdown
            </h3>
            <div className="space-y-4">
              {expensesByCategory?.map((category) => {
                const percentage = totalExpenses > 0 ? (parseFloat(category.total) / totalExpenses) * 100 : 0;
                return (
                  <div key={category.categoryId}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-gray-600">{category.categoryName}</span>
                      <span className="font-medium">{formatCurrency(category.total)}</span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                  </div>
                );
              })}
              {expensesByCategory?.length === 0 && (
                <p className="text-center text-gray-500 py-4">No expenses found</p>
              )}
            </div>
            {totalExpenses > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>{formatCurrency(totalExpenses)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Dues Report</h3>
            <div className="space-y-4">
              {employeesWithPendingDues.map((employee) => {
                const initials = employee.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2);

                return (
                  <div key={employee.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center mr-3">
                        <span className="text-white text-xs font-medium">{initials}</span>
                      </div>
                      <span className="font-medium">{employee.name}</span>
                    </div>
                    <span className="font-medium text-warning">{formatCurrency(employee.pendingAmount)}</span>
                  </div>
                );
              })}
              {employeesWithPendingDues.length === 0 && (
                <p className="text-center text-gray-500 py-4">No pending dues</p>
              )}
            </div>
            {totalPendingDues > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between font-semibold">
                  <span>Total Pending</span>
                  <span className="text-warning">{formatCurrency(totalPendingDues)}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Export Section */}
      <Card>
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <Select defaultValue="this-month">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-3-months">Last 3 Months</SelectItem>
                  <SelectItem value="this-year">This Year</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Include</label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Expenses</SelectItem>
                  <SelectItem value="pending">Pending Only</SelectItem>
                  <SelectItem value="paid">Paid Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end">
              <Button onClick={handleExport} className="w-full bg-success hover:bg-success/90">
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Export to Excel
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
