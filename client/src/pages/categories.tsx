import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MoreVertical } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import AddCategoryModal from "@/components/modals/add-category-modal";
import type { Category } from "@shared/schema";

export default function Categories() {
  const [showAddModal, setShowAddModal] = useState(false);

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: expensesByCategory } = useQuery<{ categoryName: string; total: string; categoryId: string }[]>({
    queryKey: ["/api/reports/expenses-by-category"],
  });

  // Create a map for quick lookup of expense totals
  const expenseTotals = new Map(
    expensesByCategory?.map(item => [item.categoryId, item.total]) || []
  );

  const getIconElement = (iconClass: string) => {
    // Map common Font Awesome classes to Lucide icons
    const iconMap: { [key: string]: string } = {
      "fas fa-car": "🚗",
      "fas fa-utensils": "🍽️",
      "fas fa-microchip": "💻",
      "fas fa-flask": "🧪",
      "fas fa-laptop": "💻",
      "fas fa-money-bill": "💰",
      "fas fa-tag": "🏷️",
    };

    return iconMap[iconClass] || "🏷️";
  };

  const getIconColor = (index: number) => {
    const colors = [
      "bg-primary bg-opacity-10 text-primary",
      "bg-green-50 text-green-500",
      "bg-purple-50 text-purple-500",
      "bg-yellow-50 text-yellow-500",
      "bg-indigo-50 text-indigo-500",
      "bg-red-50 text-red-500",
    ];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <div>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Expense Categories</h2>
          <Button onClick={() => setShowAddModal(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Expense Categories</h2>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories?.map((category, index) => {
          const total = expenseTotals.get(category.id) || "0";
          return (
            <Card key={category.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mr-4 ${getIconColor(index)}`}>
                      <span className="text-xl">{getIconElement(category.icon || "fas fa-tag")}</span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{category.name}</h3>
                      <p className="text-sm text-gray-600">{category.description}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">This month</span>
                  <span className="font-semibold text-gray-900">{formatCurrency(total)}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {categories?.length === 0 && (
          <div className="col-span-full text-center py-12">
            <p className="text-gray-500 text-lg">No categories found</p>
            <p className="text-gray-400 mt-2">Add your first expense category to get started</p>
          </div>
        )}
      </div>

      <AddCategoryModal open={showAddModal} onOpenChange={setShowAddModal} />
    </div>
  );
}
