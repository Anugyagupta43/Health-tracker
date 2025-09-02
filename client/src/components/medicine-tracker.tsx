import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Bell, Clock, Leaf, ChevronRight, MoreVertical, Search } from "lucide-react";

export default function MedicineTracker() {
  const [medicineSearch, setMedicineSearch] = useState("");
  const [showMedicineInfo, setShowMedicineInfo] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch today's medicine intakes
  const { data: todaysIntakes, isLoading: intakesLoading } = useQuery({
    queryKey: ["/api/medicine-intakes/today"],
    retry: false,
  });

  // Update medicine intake mutation
  const updateIntakeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PATCH", `/api/medicine-intakes/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medicine-intakes/today"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update medicine intake.",
        variant: "destructive",
      });
    },
  });

  const handleIntakeToggle = (intakeId: string, isTaken: boolean) => {
    updateIntakeMutation.mutate({
      id: intakeId,
      data: {
        isTaken,
        takenTime: isTaken ? new Date() : null,
      },
    });
  };

  const handleMedicineSearch = () => {
    if (medicineSearch.trim()) {
      setShowMedicineInfo(true);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Medicine Tracker */}
      <div className="lg:col-span-2">
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-foreground">Today's Medications</h3>
              <Button data-testid="button-add-medicine">
                <Plus className="mr-2 h-4 w-4" />
                Add Medicine
              </Button>
            </div>

            {/* Daily Medicine Checklist */}
            {intakesLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-secondary/30 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : !todaysIntakes || (todaysIntakes as any[])?.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No medications scheduled for today.</p>
                <Button variant="outline" className="mt-2" data-testid="button-add-first-medicine">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Medicine
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {(todaysIntakes as any[]).map((intake: any) => {
                  const scheduledTime = new Date(intake.scheduledTime);
                  const timeString = scheduledTime.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  });

                  return (
                    <div 
                      key={intake.id} 
                      className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg"
                      data-testid={`medicine-intake-${intake.id}`}
                    >
                      <div className="flex items-center">
                        <Checkbox
                          checked={intake.isTaken}
                          onCheckedChange={(checked) => 
                            handleIntakeToggle(intake.id, checked as boolean)
                          }
                          className="mr-4"
                          data-testid={`checkbox-intake-${intake.id}`}
                        />
                        <div>
                          <h4 className="font-medium text-foreground">
                            {intake.medicine.name} {intake.medicine.dosage}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            Scheduled: {timeString}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={intake.isTaken ? "default" : "secondary"}>
                          {intake.isTaken ? "Completed" : "Pending"}
                        </Badge>
                        <Button variant="ghost" size="icon" data-testid={`button-more-${intake.id}`}>
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Medicine Search & Information */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-4">Medicine Information</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Search for medication information, side effects, and alternatives.
            </p>
            
            <div className="flex space-x-2 mb-4">
              <Input
                value={medicineSearch}
                onChange={(e) => setMedicineSearch(e.target.value)}
                placeholder="Search medicine name..."
                className="flex-1"
                data-testid="input-medicine-search"
              />
              <Button onClick={handleMedicineSearch} data-testid="button-search-medicine">
                <Search className="h-4 w-4" />
              </Button>
            </div>

            {/* Medicine Info Results */}
            {showMedicineInfo && (
              <div className="border-t border-border pt-4">
                <div className="bg-secondary/30 rounded-lg p-4">
                  <h4 className="font-medium text-foreground mb-2">
                    {medicineSearch || "Medicine Information"}
                  </h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p><strong>Common Uses:</strong> Information will be displayed here</p>
                    <p><strong>Active Ingredient:</strong> Details about active ingredients</p>
                    <p><strong>Common Side Effects:</strong> Potential side effects listed</p>
                    <p><strong>Alternatives:</strong> Alternative medications or treatments</p>
                  </div>
                  <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-800 dark:text-blue-400">
                    <i className="fas fa-info-circle mr-1"></i>
                    Informational only — not medical advice. Consult healthcare providers for medical decisions.
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Medicine Management Sidebar */}
      <div className="space-y-6">
        {/* Reminders */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              <Bell className="inline-block text-primary mr-2 h-5 w-5" />
              Upcoming Reminders
            </h3>
            
            <div className="space-y-3">
              {!todaysIntakes || (todaysIntakes as any[])?.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming reminders.</p>
              ) : (
                (todaysIntakes as any[])
                  ?.filter((intake: any) => !intake.isTaken)
                  .slice(0, 3)
                  .map((intake: any) => {
                    const scheduledTime = new Date(intake.scheduledTime);
                    const timeString = scheduledTime.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    });

                    return (
                      <div 
                        key={intake.id}
                        className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg"
                        data-testid={`reminder-${intake.id}`}
                      >
                        <div>
                          <p className="font-medium text-foreground text-sm">
                            {intake.medicine.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {timeString} • {intake.medicine.dosage}
                          </p>
                        </div>
                        <Clock className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                      </div>
                    );
                  })
              )}
            </div>
          </CardContent>
        </Card>

        {/* OTC Remedies */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              <Leaf className="inline-block text-chart-2 mr-2 h-5 w-5" />
              Natural Remedies
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Browse home remedies and over-the-counter options.
            </p>
            
            <div className="space-y-3">
              <Button 
                variant="ghost" 
                className="w-full justify-between p-3 h-auto"
                data-testid="button-headache-remedies"
              >
                <div className="text-left">
                  <p className="font-medium text-foreground text-sm">Headache Relief</p>
                  <p className="text-xs text-muted-foreground">Natural & OTC options</p>
                </div>
                <ChevronRight className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                className="w-full justify-between p-3 h-auto"
                data-testid="button-sleep-remedies"
              >
                <div className="text-left">
                  <p className="font-medium text-foreground text-sm">Sleep Support</p>
                  <p className="text-xs text-muted-foreground">Herbal & lifestyle tips</p>
                </div>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
