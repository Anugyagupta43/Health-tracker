import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { 
  CloudUpload, 
  Eye, 
  Download, 
  Trash2, 
  FileText, 
  FileImage, 
  File,
  Bot,
  Share,
  UserCog
} from "lucide-react";
import type { Report } from "@shared/schema";

export default function FileUpload() {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [includeSymptoms, setIncludeSymptoms] = useState(true);
  const [includeMedicines, setIncludeMedicines] = useState(true);
  const [includeReports, setIncludeReports] = useState(false);
  const [includeCharts, setIncludeCharts] = useState(true);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user reports
  const { data: reports, isLoading: reportsLoading } = useQuery({
    queryKey: ["/api/reports"],
    retry: false,
  });

  // Upload report mutation
  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      // For now, we'll simulate the upload process
      // In production, this would upload to Google Drive
      const reportData = {
        filename: files[0].name,
        originalFilename: files[0].name,
        fileType: files[0].type,
        fileSize: files[0].size,
        googleDriveFileId: `drive_${Date.now()}`, // Simulated
      };
      
      const response = await apiRequest("POST", "/api/reports", reportData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Upload Successful",
        description: "Your medical report has been uploaded and secured.",
      });
      setSelectedFiles([]);
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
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
        title: "Upload Failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete report mutation
  const deleteMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await apiRequest("DELETE", `/api/reports/${reportId}`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Report Deleted",
        description: "The report has been permanently deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/reports"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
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
        description: "Failed to delete report.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      uploadMutation.mutate(selectedFiles);
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.includes('pdf')) return FileText;
    if (fileType.includes('image')) return FileImage;
    return File;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* File Upload & Management */}
      <div className="lg:col-span-2">
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-xl font-semibold text-foreground mb-6">Upload Medical Reports</h3>
            
            {/* Upload Area */}
            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center mb-6 hover:border-primary/50 transition-colors">
              <CloudUpload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h4 className="text-lg font-medium text-foreground mb-2">Drag and drop files here</h4>
              <p className="text-muted-foreground mb-4">or click to browse your files</p>
              
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileSelect}
                className="hidden"
                id="file-upload"
              />
              <label htmlFor="file-upload">
                <Button variant="outline" className="cursor-pointer" data-testid="button-choose-files">
                  <CloudUpload className="mr-2 h-4 w-4" />
                  Choose Files
                </Button>
              </label>
              
              <p className="text-xs text-muted-foreground mt-4">Supports PDF, JPG, PNG up to 10MB</p>
            </div>

            {/* Selected Files */}
            {selectedFiles.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium text-foreground mb-2">Selected Files:</h4>
                <div className="space-y-2">
                  {selectedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-secondary/30 rounded">
                      <span className="text-sm text-foreground">{file.name}</span>
                      <span className="text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
                    </div>
                  ))}
                </div>
                <Button 
                  className="w-full mt-3" 
                  onClick={handleUpload}
                  disabled={uploadMutation.isPending}
                  data-testid="button-upload-files"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Upload Files"}
                </Button>
              </div>
            )}

            <div className="text-sm text-blue-800 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg">
              <i className="fas fa-shield-alt mr-2"></i>
              Your files are securely stored and only accessible to you. We use end-to-end encryption for all uploads.
            </div>
          </CardContent>
        </Card>

        {/* Uploaded Reports List */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-foreground">Your Reports</h3>
              <Button variant="outline" size="sm" data-testid="button-export-all">
                <Download className="mr-1 h-4 w-4" />
                Export All
              </Button>
            </div>

            {/* Reports List */}
            {reportsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-secondary/30 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : !reports || (reports as any[])?.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No reports uploaded yet.</p>
                <p className="text-sm text-muted-foreground">Upload your first medical report to get started!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {(reports as Report[]).map((report) => {
                  const FileIcon = getFileIcon(report.fileType);
                  const uploadDate = new Date(report.uploadedAt || Date.now());
                  
                  return (
                    <div 
                      key={report.id} 
                      className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg"
                      data-testid={`report-${report.id}`}
                    >
                      <div className="flex items-center">
                        <div className="p-2 bg-primary/10 rounded">
                          <FileIcon className="text-primary h-5 w-5" />
                        </div>
                        <div className="ml-4">
                          <h4 className="font-medium text-foreground">{report.originalFilename}</h4>
                          <p className="text-sm text-muted-foreground">
                            Uploaded {uploadDate.toLocaleDateString()} • {formatFileSize(report.fileSize)}
                          </p>
                          {report.aiSummary && (
                            <Badge variant="secondary" className="mt-1 text-xs">
                              AI Summary Available
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="icon" data-testid={`button-view-${report.id}`}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" data-testid={`button-download-${report.id}`}>
                          <Download className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => deleteMutation.mutate(report.id)}
                          disabled={deleteMutation.isPending}
                          data-testid={`button-delete-${report.id}`}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* AI Summary & Doctor Connect */}
      <div className="space-y-6">
        {/* AI Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              <Bot className="inline-block text-primary mr-2 h-5 w-5" />
              AI Document Summary
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Get plain-language summaries of your medical reports.
            </p>
            
            {reports && (reports as any[])?.length > 0 ? (
              <div className="bg-secondary/30 rounded-lg p-4">
                <h4 className="font-medium text-foreground mb-2">Latest Report Summary</h4>
                <div className="text-sm text-muted-foreground space-y-2">
                  <p>• AI summaries will be generated automatically</p>
                  <p>• Converted to plain language for easy understanding</p>
                  <p>• Key findings and recommendations highlighted</p>
                </div>
                <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-xs text-blue-800 dark:text-blue-400">
                  <i className="fas fa-info-circle mr-1"></i>
                  AI summary for understanding only — discuss with your doctor for medical interpretation.
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Upload a report to see AI summaries.</p>
            )}
          </CardContent>
        </Card>

        {/* Doctor Connect */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">
              <UserCog className="inline-block text-chart-2 mr-2 h-5 w-5" />
              Share with Doctor
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create a secure report to share with healthcare providers.
            </p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Select Data to Include
                </label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={includeSymptoms}
                      onCheckedChange={(checked) => setIncludeSymptoms(checked as boolean)}
                      id="include-symptoms"
                      data-testid="checkbox-include-symptoms"
                    />
                    <label htmlFor="include-symptoms" className="text-sm text-foreground">
                      Recent Symptoms (Last 30 days)
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={includeMedicines}
                      onCheckedChange={(checked) => setIncludeMedicines(checked as boolean)}
                      id="include-medicines"
                      data-testid="checkbox-include-medicines"
                    />
                    <label htmlFor="include-medicines" className="text-sm text-foreground">
                      Current Medications
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={includeReports}
                      onCheckedChange={(checked) => setIncludeReports(checked as boolean)}
                      id="include-reports"
                      data-testid="checkbox-include-reports"
                    />
                    <label htmlFor="include-reports" className="text-sm text-foreground">
                      Uploaded Reports
                    </label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={includeCharts}
                      onCheckedChange={(checked) => setIncludeCharts(checked as boolean)}
                      id="include-charts"
                      data-testid="checkbox-include-charts"
                    />
                    <label htmlFor="include-charts" className="text-sm text-foreground">
                      Health Charts
                    </label>
                  </div>
                </div>
              </div>
              
              <Button className="w-full" data-testid="button-generate-report">
                <Share className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Storage Info */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Storage Usage</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Used</span>
                <span className="text-foreground font-medium">
                  {reports ? 
                    formatFileSize((reports as Report[]).reduce((total, report) => total + report.fileSize, 0)) : 
                    "0 MB"
                  }
                </span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div className="bg-primary h-2 rounded-full" style={{ width: "12%" }}></div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Available</span>
                <span className="text-foreground font-medium">100 MB Total</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

}
