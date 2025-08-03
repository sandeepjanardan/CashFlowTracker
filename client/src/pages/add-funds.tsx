import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertFundAdditionSchema, type InsertFundAddition, type FundAddition } from "@shared/schema";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency } from "@/lib/currency";
import { Plus } from "lucide-react";

export default function AddFunds() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: fundAdditions, isLoading } = useQuery<FundAddition[]>({
    queryKey: ["/api/fund-additions"],
  });

  const form = useForm<InsertFundAddition>({
    resolver: zodResolver(insertFundAdditionSchema),
    defaultValues: {
      investorName: "",
      amount: "0",
      date: new Date(),
      comments: "",
    },
  });

  const createFundAdditionMutation = useMutation({
    mutationFn: async (data: InsertFundAddition) => {
      const response = await apiRequest("POST", "/api/fund-additions", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fund-additions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/company-settings"] });
      toast({
        title: "Fund Added",
        description: "The fund has been successfully added to the company balance.",
      });
      form.reset({
        investorName: "",
        amount: "0",
        date: new Date(),
        comments: "",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add fund. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertFundAddition) => {
    createFundAdditionMutation.mutate(data);
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Funds</h2>
      
      <Card className="mb-8">
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="investorName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Investor Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter investor name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Investment Amount *</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500">₹</span>
                        <Input
                          type="number"
                          step="0.01"
                          className="pl-8"
                          placeholder="0.00"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date *</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : field.value}
                        onChange={(e) => field.onChange(new Date(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="comments"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Comments</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder="Additional notes about this investment..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex space-x-4">
                <Button
                  type="submit"
                  disabled={createFundAdditionMutation.isPending}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {createFundAdditionMutation.isPending ? "Adding..." : "Add Funds"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => form.reset()}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Recent Fund Additions */}
      <Card>
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Fund Additions</h3>
        </div>
        <CardContent className="p-6">
          <div className="space-y-4">
            {isLoading ? (
              <p className="text-center text-gray-500">Loading...</p>
            ) : fundAdditions && fundAdditions.length > 0 ? (
              fundAdditions.map((fund) => (
                <div key={fund.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                  <div>
                    <p className="font-medium text-gray-900">{fund.investorName}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(fund.date).toLocaleDateString("en-IN")}
                    </p>
                    {fund.comments && (
                      <p className="text-sm text-gray-500 mt-1">{fund.comments}</p>
                    )}
                  </div>
                  <span className="font-semibold text-success">
                    +{formatCurrency(fund.amount)}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-8">No fund additions yet</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
