import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Shield, TrendingUp, Users } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="text-primary text-2xl mr-3" />
              <h1 className="text-xl font-bold text-foreground">HealthTracker</h1>
            </div>
            <Button onClick={handleLogin} data-testid="button-login">
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
            Take Control of Your <span className="text-primary">Health Journey</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Track symptoms, manage medications, and stay informed about your wellness. 
            A comprehensive health information platform designed for your peace of mind.
          </p>
          
          <div className="bg-card rounded-lg border border-border p-4 mb-8 max-w-4xl mx-auto">
            <div className="flex items-center justify-center">
              <div className="text-sm text-muted-foreground text-center">
                <Shield className="inline-block mr-2 h-4 w-4" />
                <strong>Important:</strong> All information provided is for educational purposes only and is not medical advice. 
                Please consult with healthcare professionals for medical decisions.
              </div>
            </div>
          </div>

          <Button 
            size="lg" 
            onClick={handleLogin}
            className="text-lg px-8 py-3"
            data-testid="button-get-started"
          >
            Get Started - It's Free
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <Card className="text-center">
            <CardHeader>
              <div className="p-3 bg-primary/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Heart className="text-primary h-8 w-8" />
              </div>
              <CardTitle>Daily Check-ins</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Quick wellness assessments with interactive cards to track how you're feeling each day.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="p-3 bg-chart-2/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <TrendingUp className="text-[var(--chart-2)] h-8 w-8" />
              </div>
              <CardTitle>Symptom Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Log symptoms with severity ratings, notes, and tags to identify patterns over time.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="p-3 bg-chart-3/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="text-[var(--chart-3)] h-8 w-8" />
              </div>
              <CardTitle>Secure Storage</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Upload and organize medical reports with Google Drive integration and AI-powered summaries.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="p-3 bg-chart-4/10 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Users className="text-[var(--chart-4)] h-8 w-8" />
              </div>
              <CardTitle>Doctor Connect</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Export comprehensive reports to share with healthcare providers for better consultations.
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">Ready to Start Your Health Journey?</CardTitle>
              <CardDescription className="text-lg">
                Join thousands of users who are taking control of their health information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                size="lg" 
                onClick={handleLogin}
                className="w-full md:w-auto text-lg px-8 py-3"
                data-testid="button-sign-up-cta"
              >
                Sign Up Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
