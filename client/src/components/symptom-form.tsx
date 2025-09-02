import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Smile, Brain, Activity, AlertTriangle, Save } from "lucide-react";

type WellnessType = "good" | "mental" | "physical" | "both";

interface SymptomFormProps {
  onSuccess?: () => void;
  className?: string;
}

export default function SymptomForm({ onSuccess, className }: SymptomFormProps) {
  const [selectedWellness, setSelectedWellness] = useState<WellnessType | null>(null);
  const [severity, setSeverity] = useState([5]);
  const [primarySymptom, setPrimarySymptom] = useState("");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Create symptom mutation
  const createSymptomMutation = useMutation({
    mutationFn: async (symptomData: any) => {
      const response = await apiRequest("POST", "/api/symptoms", symptomData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Symptom Logged",
        description: "Your symptom entry has been saved successfully.",
      });
      // Reset form
      resetForm();
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["/api/symptoms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      onSuccess?.();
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
        description: "Failed to save symptom entry. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSelectedWellness(null);
    setPrimarySymptom("");
    setNotes("");
    setTags("");
    setSeverity([5]);
  };

  const handleWellnessSelect = (wellness: WellnessType) => {
    setSelectedWellness(wellness);
    if (wellness === "good") {
      // Immediately save "feeling good" entry
      createSymptomMutation.mutate({
        wellness: "good",
        primarySymptom: null,
        severity: null,
        notes: "Feeling good today",
        tags: [],
      });
    }
  };

  const handleSubmitSymptom = () => {
    if (!selectedWellness || selectedWellness === "good") return;

    const symptomData = {
      wellness: selectedWellness,
      primarySymptom: primarySymptom || null,
      severity: severity[0],
      notes: notes || null,
      tags: tags ? tags.split(",").map(tag => tag.trim()).filter(Boolean) : [],
    };

    createSymptomMutation.mutate(symptomData);
  };

  const wellnessCards = [
    {
      type: "good" as WellnessType,
      icon: Smile,
      title: "Feeling Good",
      description: "No symptoms today",
      bgColor: "bg-green-100 dark:bg-green-900/30",
      iconColor: "text-green-600 dark:text-green-400",
    },
    {
      type: "mental" as WellnessType,
      icon: Brain,
      title: "Mentally Unwell",
      description: "Stress, anxiety, or mood",
      bgColor: "bg-blue-100 dark:bg-blue-900/30",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      type: "physical" as WellnessType,
      icon: Activity,
      title: "Physically Unwell",
      description: "Pain, fatigue, or discomfort",
      bgColor: "bg-orange-100 dark:bg-orange-900/30",
      iconColor: "text-orange-600 dark:text-orange-400",
    },
    {
      type: "both" as WellnessType,
      icon: AlertTriangle,
      title: "Both Mental & Physical",
      description: "Multiple symptoms",
      bgColor: "bg-red-100 dark:bg-red-900/30",
      iconColor: "text-red-600 dark:text-red-400",
    },
  ];

  return (
    <Card className={className}>
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold text-foreground mb-6">How are you feeling today?</h3>
        
        {/* Wellness Check Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {wellnessCards.map((card) => {
            const Icon = card.icon;
            const isSelected = selectedWellness === card.type;
            
            return (
              <div
                key={card.type}
                className={`symptom-card bg-secondary/50 hover:bg-secondary border border-border rounded-lg p-4 cursor-pointer transition-all ${
                  isSelected ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => handleWellnessSelect(card.type)}
                data-testid={`card-wellness-${card.type}`}
              >
                <div className="flex items-center">
                  <div className={`p-3 ${card.bgColor} rounded-full`}>
                    <Icon className={`${card.iconColor} h-6 w-6`} />
                  </div>
                  <div className="ml-4">
                    <h4 className="font-medium text-foreground">{card.title}</h4>
                    <p className="text-sm text-muted-foreground">{card.description}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Detailed Symptom Form */}
        {selectedWellness && selectedWellness !== "good" && (
          <div className="border-t border-border pt-6">
            <h4 className="font-medium text-foreground mb-4">Symptom Details</h4>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="primarySymptom">Primary Symptom</Label>
                <Select value={primarySymptom} onValueChange={setPrimarySymptom}>
                  <SelectTrigger data-testid="select-primary-symptom">
                    <SelectValue placeholder="Select symptom..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="headache">Headache</SelectItem>
                    <SelectItem value="fatigue">Fatigue</SelectItem>
                    <SelectItem value="nausea">Nausea</SelectItem>
                    <SelectItem value="anxiety">Anxiety</SelectItem>
                    <SelectItem value="depression">Depression</SelectItem>
                    <SelectItem value="joint-pain">Joint Pain</SelectItem>
                    <SelectItem value="insomnia">Insomnia</SelectItem>
                    <SelectItem value="back-pain">Back Pain</SelectItem>
                    <SelectItem value="stomach-pain">Stomach Pain</SelectItem>
                    <SelectItem value="dizziness">Dizziness</SelectItem>
                    <SelectItem value="stress">Stress</SelectItem>
                    <SelectItem value="muscle-pain">Muscle Pain</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label htmlFor="severity">
                  Severity: <span className="text-primary font-semibold">{severity[0]}</span>/10
                </Label>
                <Slider
                  value={severity}
                  onValueChange={setSeverity}
                  max={10}
                  min={1}
                  step={1}
                  className="w-full mt-2 severity-slider"
                  data-testid="slider-severity"
                />
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Mild</span>
                  <span>Moderate</span>
                  <span>Severe</span>
                </div>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Describe your symptoms, potential triggers, duration, or other relevant details..."
                  className="resize-none mt-1"
                  data-testid="textarea-notes"
                />
              </div>
              
              <div>
                <Label htmlFor="tags">Tags (Optional)</Label>
                <Input
                  id="tags"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g., work-stress, weather-change, after-meal, morning"
                  className="mt-1"
                  data-testid="input-tags"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Separate multiple tags with commas
                </p>
              </div>
            </div>
            
            <Button 
              className="w-full mt-6" 
              onClick={handleSubmitSymptom}
              disabled={createSymptomMutation.isPending || !primarySymptom}
              data-testid="button-save-symptom"
            >
              {createSymptomMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Symptom Entry
                </>
              )}
            </Button>
          </div>
        )}

        {/* Form submission feedback */}
        {createSymptomMutation.isPending && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-400">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 inline-block mr-2"></div>
              Saving your symptom entry securely...
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
