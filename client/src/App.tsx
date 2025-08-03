import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import AddFunds from "@/pages/add-funds";
import Employees from "@/pages/employees";
import AddExpense from "@/pages/add-expense";
import Reports from "@/pages/reports";
import Categories from "@/pages/categories";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 p-8">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/add-funds" component={AddFunds} />
          <Route path="/employees" component={Employees} />
          <Route path="/add-expense" component={AddExpense} />
          <Route path="/reports" component={Reports} />
          <Route path="/categories" component={Categories} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-gray-50">
          <Header />
          <Router />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
