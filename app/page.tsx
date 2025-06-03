import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, ShieldCheck, Sparkles, FileText } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/40">
      <header className="border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent" />
            <div className="leading-tight">
              <div className="font-semibold">SmartForms AI</div>
              <div className="text-xs text-muted-foreground">Tax Form Assistant (Demo)</div>
            </div>
          </div>
          <Link href="/form/1040">
            <Button>
              Launch demo <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm text-muted-foreground mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              AI-assisted form completion
            </div>
            <h1 className="text-4xl font-semibold tracking-tight">
              Complete complex tax forms faster—without sacrificing accuracy.
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-xl">
              SmartForms AI turns free-form inputs into structured, validated form fields. Review, edit, and export a clean summary in minutes.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link href="/form/1040">
                <Button size="lg" className="w-full sm:w-auto">
                  Start Form 1040 demo <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  See features
                </Button>
              </a>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Demo only. Not for tax filing. Consult a tax professional for real preparation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  Consistency & validation
                </CardTitle>
                <CardDescription>
                  Built-in schema validation and guided steps reduce mistakes and missing fields.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Review & export
                </CardTitle>
                <CardDescription>
                  Review a clean summary and export the result as PDF or JSON.
                </CardDescription>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                Includes a clear “DEMO - NOT FOR TAX FILING” watermark on generated PDFs.
              </CardContent>
            </Card>
          </div>
        </div>

        <section id="features" className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Multi-step workflow</CardTitle>
              <CardDescription>Personal info → Income → Deductions → Review → Export</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>AI form fill</CardTitle>
              <CardDescription>
                Tell the assistant “I made $75k on W-2 and $8k on 1099” and watch it populate.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Structured outputs</CardTitle>
              <CardDescription>Export structured JSON for downstream workflows.</CardDescription>
            </CardHeader>
          </Card>
        </section>
      </main>
    </div>
  );
}
