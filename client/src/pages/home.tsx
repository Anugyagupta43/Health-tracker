import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import WellnessCheck from "@/components/wellness-check";
import MedicineTracker from "@/components/medicine-tracker";
import FileUpload from "@/components/file-upload";
import HealthCharts from "@/components/health-charts";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, PillBottle, FileText, TrendingUp, Shield, Heart } from "lucide-react";

type TabType = "symptoms" | "medicines" | "reports" | "charts";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("symptoms");
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  // Fetch dashboard stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  const userName = (user as any)?.firstName || (user as any)?.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, <span data-testid="text-username">{userName}</span>
          </h2>
          <p className="text-muted-foreground mb-6">
            Track your health, manage medications, and stay informed about your wellness journey.
          </p>
          
          {/* Disclaimer */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-center">
                <div className="text-sm text-muted-foreground text-center">
                  <Shield className="inline-block mr-2 h-4 w-4" />
                  <strong>Important:</strong> All information provided is for educational purposes only and is not medical advice. 
                  Please consult with healthcare professionals for medical decisions.
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Calendar className="text-primary h-5 w-5" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Days Tracked</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-days-tracked">
                      {statsLoading ? "..." : ((stats as any)?.daysTracked || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-chart-2/10 rounded-lg">
                    <PillBottle className="text-[var(--chart-2)] h-5 w-5" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Active Medicines</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-active-medicines">
                      {statsLoading ? "..." : ((stats as any)?.activeMedicines || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-chart-3/10 rounded-lg">
                    <FileText className="text-[var(--chart-3)] h-5 w-5" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Reports Uploaded</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-reports-uploaded">
                      {statsLoading ? "..." : ((stats as any)?.reportsUploaded || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-chart-4/10 rounded-lg">
                    <TrendingUp className="text-[var(--chart-4)] h-5 w-5" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-muted-foreground">Symptom Entries</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-symptom-entries">
                      {statsLoading ? "..." : ((stats as any)?.symptomEntries || 0)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-border">
            <nav className="-mb-px flex space-x-8">
              <button
                className={`border-b-2 py-2 px-1 text-sm font-medium transition-colors ${
                  activeTab === "symptoms"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("symptoms")}
                data-testid="tab-symptoms"
              >
                <Heart className="inline-block mr-2 h-4 w-4" />
                Symptoms
              </button>
              <button
                className={`border-b-2 py-2 px-1 text-sm font-medium transition-colors ${
                  activeTab === "medicines"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("medicines")}
                data-testid="tab-medicines"
              >
                <PillBottle className="inline-block mr-2 h-4 w-4" />
                Medicines
              </button>
              <button
                className={`border-b-2 py-2 px-1 text-sm font-medium transition-colors ${
                  activeTab === "reports"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("reports")}
                data-testid="tab-reports"
              >
                <FileText className="inline-block mr-2 h-4 w-4" />
                Reports
              </button>
              <button
                className={`border-b-2 py-2 px-1 text-sm font-medium transition-colors ${
                  activeTab === "charts"
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
                onClick={() => setActiveTab("charts")}
                data-testid="tab-charts"
              >
                <TrendingUp className="inline-block mr-2 h-4 w-4" />
                Charts
              </button>
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === "symptoms" && <WellnessCheck />}
        {activeTab === "medicines" && <MedicineTracker />}
        {activeTab === "reports" && <FileUpload />}
        {activeTab === "charts" && <HealthCharts />}
      </div>
    </div>
  );
}
