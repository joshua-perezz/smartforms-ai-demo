"use client";

import { TaxFormData } from "@/lib/form-data";
import { exportToJSON, exportToPDF } from "@/lib/export";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileJson, FileText } from "lucide-react";

interface ExportStepProps {
  formData: TaxFormData;
}

export function ExportStep({ formData }: ExportStepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Export</h2>
        <p className="text-muted-foreground">
          Download a demo PDF or structured JSON snapshot of the form.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Download options</CardTitle>
          <CardDescription>
            The PDF includes a watermark: “DEMO - NOT FOR TAX FILING”.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3">
          <Button onClick={() => exportToPDF(formData)} className="w-full sm:w-auto">
            <FileText className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
          <Button variant="outline" onClick={() => exportToJSON(formData)} className="w-full sm:w-auto">
            <FileJson className="h-4 w-4 mr-2" />
            Export JSON
          </Button>
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base">Demo notice</CardTitle>
          <CardDescription>
            This experience is a product demo. Do not use it for real tax filing.
          </CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          For real tax preparation, consult an accredited tax professional.
        </CardContent>
      </Card>
    </div>
  );
}

