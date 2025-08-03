import { apiRequest } from "./queryClient";

export interface ExportFilters {
  startDate?: string;
  endDate?: string;
  category?: string;
  employee?: string;
  status?: string;
}

export async function exportToExcel(filters: ExportFilters = {}): Promise<void> {
  try {
    const response = await apiRequest("POST", "/api/export/excel", filters);
    
    // Create blob from response
    const blob = await response.blob();
    
    // Create download link
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses-${new Date().toISOString().split('T')[0]}.xlsx`;
    
    // Trigger download
    document.body.appendChild(link);
    link.click();
    
    // Cleanup
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Export failed:', error);
    throw new Error('Failed to export data to Excel');
  }
}
