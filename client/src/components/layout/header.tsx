import { ChartLine, Download, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportToExcel } from "@/lib/excel-export";
import { useToast } from "@/hooks/use-toast";

export default function Header() {
  const { toast } = useToast();

  const handleExport = async () => {
    try {
      await exportToExcel();
      toast({
        title: "Export Successful",
        description: "Your data has been exported to Excel.",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "There was an error exporting your data.",
        variant: "destructive",
      });
    }
  };

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <ChartLine className="text-primary text-2xl mr-3" />
            <h1 className="text-xl font-semibold text-gray-900">FinanceTracker Pro</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button onClick={handleExport} variant="default">
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
            <div className="flex items-center">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <User className="text-white text-sm" />
              </div>
              <span className="ml-2 text-sm font-medium text-gray-700">Admin User</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
