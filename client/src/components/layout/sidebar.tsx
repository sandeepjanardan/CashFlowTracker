import { 
  LayoutDashboard, 
  PlusCircle, 
  Users, 
  Receipt, 
  BarChart3, 
  Tags 
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Add Funds", href: "/add-funds", icon: PlusCircle },
  { name: "Employees", href: "/employees", icon: Users },
  { name: "Add Expense", href: "/add-expense", icon: Receipt },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Categories", href: "/categories", icon: Tags },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <nav className="w-64 bg-white shadow-sm min-h-screen border-r border-gray-200">
      <div className="p-6">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center px-4 py-3 rounded-lg font-medium transition-colors",
                    isActive
                      ? "text-primary bg-blue-50"
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
