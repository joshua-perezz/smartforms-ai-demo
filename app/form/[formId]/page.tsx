import Link from "next/link";
import { TaxFormWizard } from "@/components/forms/TaxFormWizard";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function FormPage({
  params,
}: {
  params: Promise<{ formId: string }>;
}) {
  const { formId } = await params;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/40">
      <header className="border-b bg-background/70 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent" />
            <div className="leading-tight">
              <div className="font-semibold">SmartForms AI</div>
              <div className="text-xs text-muted-foreground">Form: {formId.toUpperCase()}</div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground">
            Demo only — not for tax filing
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <TaxFormWizard />
      </main>
    </div>
  );
}

