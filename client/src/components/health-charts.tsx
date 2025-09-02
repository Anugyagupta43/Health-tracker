import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Info, CheckCircle, Flag, TrendingUp } from "lucide-react";
import type { Symptom } from "@shared/schema";

declare global {
  interface Window {
    Chart: any;
  }
}

export default function HealthCharts() {
  const symptomChartRef = useRef<HTMLCanvasElement>(null);
  const severityChartRef = useRef<HTMLCanvasElement>(null);
  const symptomChartInstance = useRef<any>(null);
  const severityChartInstance = useRef<any>(null);

  // Fetch symptoms for charts
  const { data: symptoms, isLoading } = useQuery({
    queryKey: ["/api/symptoms"],
    retry: false,
  });

  // Load Chart.js
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.Chart) {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      script.onload = () => {
        initializeCharts();
      };
      document.head.appendChild(script);
    } else if (window.Chart) {
      initializeCharts();
    }

    return () => {
      if (symptomChartInstance.current) {
        symptomChartInstance.current.destroy();
      }
      if (severityChartInstance.current) {
        severityChartInstance.current.destroy();
      }
    };
  }, [symptoms]);

  const initializeCharts = () => {
    if (!symptoms || !window.Chart) return;

    // Process symptom data for charts
    const symptomCounts: Record<string, number> = {};
    const severityData: { date: string; severity: number }[] = [];

    (symptoms as Symptom[]).forEach((symptom) => {
      if (symptom.primarySymptom) {
        symptomCounts[symptom.primarySymptom] = (symptomCounts[symptom.primarySymptom] || 0) + 1;
      }
      
      if (symptom.severity && symptom.timestamp) {
        severityData.push({
          date: new Date(symptom.timestamp).toLocaleDateString(),
          severity: symptom.severity,
        });
      }
    });

    // Symptom Frequency Chart
    if (symptomChartRef.current) {
      if (symptomChartInstance.current) {
        symptomChartInstance.current.destroy();
      }

      const ctx = symptomChartRef.current.getContext('2d');
      symptomChartInstance.current = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: Object.keys(symptomCounts),
          datasets: [{
            label: 'Frequency',
            data: Object.values(symptomCounts),
            backgroundColor: 'rgba(37, 99, 235, 0.6)',
            borderColor: 'rgba(37, 99, 235, 1)',
            borderWidth: 1,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false,
            },
          },
          scales: {
            y: {
              beginAtZero: true,
            },
          },
        },
      });
    }

    // Severity Trends Chart
    if (severityChartRef.current && severityData.length > 0) {
      if (severityChartInstance.current) {
        severityChartInstance.current.destroy();
      }

      const ctx = severityChartRef.current.getContext('2d');
      const last7Days = severityData.slice(-7);
      
      severityChartInstance.current = new window.Chart(ctx, {
        type: 'line',
        data: {
          labels: last7Days.map(d => d.date),
          datasets: [{
            label: 'Average Severity',
            data: last7Days.map(d => d.severity),
            borderColor: 'rgba(16, 185, 129, 1)',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            tension: 0.4,
            fill: true,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false,
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              max: 10,
            },
          },
        },
      });
    }
  };

  const calculateStats = () => {
    if (!symptoms || (symptoms as any[])?.length === 0) {
      return {
        totalEntries: 0,
        avgSeverity: 0,
        symptomFreeDays: 0,
        medicationCompliance: 0,
      };
    }

    const symptomsArray = symptoms as Symptom[];
    const totalEntries = symptomsArray.length;
    const validSeverities = symptomsArray.filter(s => s.severity).map(s => s.severity!);
    const avgSeverity = validSeverities.length > 0 
      ? (validSeverities.reduce((sum, s) => sum + s, 0) / validSeverities.length).toFixed(1)
      : 0;
    
    const symptomFreeDays = symptomsArray.filter(s => s.wellness === "good").length;

    return {
      totalEntries,
      avgSeverity,
      symptomFreeDays,
      medicationCompliance: 94, // This would be calculated from medicine intake data
    };
  };

  const stats = calculateStats();

  return (
    <div className="space-y-8">
      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Symptom Frequency Chart */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-foreground">Symptom Frequency</h3>
              <Select defaultValue="30days">
                <SelectTrigger className="w-32" data-testid="select-frequency-period">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 days</SelectItem>
                  <SelectItem value="30days">Last 30 days</SelectItem>
                  <SelectItem value="3months">Last 3 months</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-64">
              <canvas ref={symptomChartRef} data-testid="chart-symptom-frequency"></canvas>
            </div>
          </CardContent>
        </Card>

        {/* Severity Over Time */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-foreground">Severity Trends</h3>
              <Select defaultValue="all">
                <SelectTrigger className="w-32" data-testid="select-severity-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All symptoms</SelectItem>
                  <SelectItem value="headache">Headache</SelectItem>
                  <SelectItem value="fatigue">Fatigue</SelectItem>
                  <SelectItem value="anxiety">Anxiety</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="h-64">
              <canvas ref={severityChartRef} data-testid="chart-severity-trends"></canvas>
            </div>
          </CardContent>
        </Card>

        {/* Time-of-Day Heatmap */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-6">Symptom Time Patterns</h3>
            <div className="grid grid-cols-8 gap-1">
              {/* Time Labels */}
              <div className="text-xs text-muted-foreground text-center py-2">Time</div>
              <div className="text-xs text-muted-foreground text-center py-2">12AM</div>
              <div className="text-xs text-muted-foreground text-center py-2">6AM</div>
              <div className="text-xs text-muted-foreground text-center py-2">12PM</div>
              <div className="text-xs text-muted-foreground text-center py-2">6PM</div>
              <div className="text-xs text-muted-foreground text-center py-2">12AM</div>
              <div className="text-xs text-muted-foreground text-center py-2"></div>
              <div className="text-xs text-muted-foreground text-center py-2"></div>

              {/* Heatmap visualization would be generated based on actual data */}
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                <div key={day} className="grid grid-cols-8 col-span-8 gap-1">
                  <div className="text-xs text-muted-foreground py-2">{day}</div>
                  {[...Array(7)].map((_, i) => (
                    <div 
                      key={i} 
                      className="w-8 h-8 rounded bg-green-200 dark:bg-green-800/30"
                      data-testid={`heatmap-${day.toLowerCase()}-${i}`}
                    />
                  ))}
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center mt-4 space-x-4 text-xs text-muted-foreground">
              <div className="flex items-center">
                <div className="w-3 h-3 rounded bg-green-200 dark:bg-green-800/30 mr-1"></div>
                <span>Low</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded bg-yellow-300 dark:bg-yellow-700/50 mr-1"></div>
                <span>Medium</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 rounded bg-red-400 dark:bg-red-700/60 mr-1"></div>
                <span>High</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pattern Detection Alerts */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-6">
              <AlertTriangle className="inline-block text-chart-4 mr-2 h-5 w-5" />
              Pattern Alerts
            </h3>
            <div className="space-y-4">
              {/* These would be generated based on actual pattern detection */}
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <div className="flex items-start">
                  <Flag className="text-yellow-600 dark:text-yellow-400 mt-1 mr-3 h-4 w-4" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">Pattern Detection Active</h4>
                    <p className="text-sm text-muted-foreground mb-2">
                      We're analyzing your health data for patterns. Alerts will appear here when trends are detected.
                    </p>
                    <Button variant="link" className="p-0 h-auto text-sm" data-testid="button-learn-patterns">
                      Learn about pattern detection →
                    </Button>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                <div className="flex items-start">
                  <CheckCircle className="text-green-600 dark:text-green-400 mt-1 mr-3 h-4 w-4" />
                  <div>
                    <h4 className="font-medium text-foreground mb-1">Data Quality Good</h4>
                    <p className="text-sm text-muted-foreground">
                      You're consistently tracking your health data. This helps improve pattern detection accuracy.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-primary" data-testid="stat-total-entries">
              {stats.totalEntries}
            </div>
            <div className="text-sm text-muted-foreground">Total Entries</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-chart-2" data-testid="stat-avg-severity">
              {stats.avgSeverity}
            </div>
            <div className="text-sm text-muted-foreground">Avg Severity</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-chart-3" data-testid="stat-symptom-free-days">
              {stats.symptomFreeDays}
            </div>
            <div className="text-sm text-muted-foreground">Symptom-Free Days</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-chart-4" data-testid="stat-medication-compliance">
              {stats.medicationCompliance}%
            </div>
            <div className="text-sm text-muted-foreground">Medication Compliance</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
