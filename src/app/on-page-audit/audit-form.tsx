"use client";

import { useRef, useState, useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { auditUrl, FormState, GenerateOnPageSeoRecommendationsOutput } from "./actions";
import { Packer } from "docx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { createDocFromAudit } from "@/lib/doc-export";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Download, FileText, Lightbulb, ListChecks, Pilcrow, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = z.object({
  url: z.string().url({ message: "Please enter a valid URL." }),
});

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? "Auditing..." : "Audit Page"}
    </Button>
  );
}

function RecommendationsSkeleton() {
    return (
        <div className="space-y-4 pt-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
        </div>
    )
}

const recommendationIcons = {
    titleTag: Pilcrow,
    metaDescription: FileText,
    headings: ListChecks,
    content: Lightbulb,
    other: Sparkles,
}

export function AuditForm() {
  const initialState: FormState = { message: "", data: undefined, issues: undefined };
  const [state, formAction] = useActionState(auditUrl, initialState);
  const { pending } = useFormStatus();

  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(['titleTag', 'metaDescription']);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
    },
  });
  
  const auditResultsRef = useRef<HTMLDivElement>(null);

  const downloadDocx = async (data: GenerateOnPageSeoRecommendationsOutput, url: string) => {
    const doc = createDocFromAudit(data, new URL(url).hostname);
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `seo-audit-${new URL(url).hostname}.docx`);
  };

  const downloadPdf = (url: string) => {
    const allItemKeys = Object.keys(state.data || {});
    setOpenAccordionItems(allItemKeys);

    // Allow time for the DOM to update before generating PDF
    setTimeout(() => {
        if (auditResultsRef.current) {
            html2canvas(auditResultsRef.current).then((canvas) => {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('p', 'mm', 'a4');
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                
                const canvasWidth = canvas.width;
                const canvasHeight = canvas.height;
                const ratio = canvasWidth / pdfWidth;
                const imgHeight = canvasHeight / ratio;
                
                let heightLeft = imgHeight;
                let position = 0;

                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
                heightLeft -= pdfHeight;

                while (heightLeft > 0) {
                    position = heightLeft - imgHeight;
                    pdf.addPage();
                    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
                    heightLeft -= pdfHeight;
                }
                
                pdf.save(`seo-audit-${new URL(url).hostname}.pdf`);
            });
        }
    }, 100);
  };

  const downloadMd = (data: GenerateOnPageSeoRecommendationsOutput, url: string) => {
    let mdContent = `# SEO Audit Results for ${new URL(url).hostname}\n\n`;
    for (const [key, value] of Object.entries(data)) {
        const title = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        mdContent += `## ${title}\n\n${value}\n\n`;
    }
    const blob = new Blob([mdContent], { type: "text/markdown;charset=utf-8" });
    saveAs(blob, `seo-audit-${new URL(url).hostname}.md`);
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>On-Page SEO Audit</CardTitle>
          <CardDescription>
            Enter a URL to get AI-powered on-page SEO recommendations.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form action={formAction}>
            <CardContent>
              <FormItem>
                <FormLabel>URL</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://example.com/blog/my-post"
                    {...form.register("url")}
                  />
                </FormControl>
                {state.issues && <FormMessage>{state.issues[0]}</FormMessage>}
              </FormItem>
            </CardContent>
            <CardFooter>
              <SubmitButton />
            </CardFooter>
          </form>
        </Form>
      </Card>

      {pending && <RecommendationsSkeleton />}

      {state.message === "Error" && !state.issues && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Audit Failed</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      
      {state.data && (
        <Card ref={auditResultsRef}>
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle>Audit Results for {new URL(form.getValues('url')).hostname}</CardTitle>
                    <CardDescription>Recommendations to improve your on-page SEO.</CardDescription>
                </div>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download options</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => downloadDocx(state.data!, form.getValues('url'))}>
                            Download as DOCX
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadPdf(form.getValues('url'))}>
                            Download as PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadMd(state.data!, form.getValues('url'))}>
                            Download as MD
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent>
                <Accordion type="multiple" value={openAccordionItems} onValueChange={setOpenAccordionItems} className="w-full">
                    {Object.entries(state.data).map(([key, value]) => {
                        const Icon = recommendationIcons[key as keyof typeof recommendationIcons] || Lightbulb;
                        const title = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                        return (
                            <AccordionItem key={key} value={key}>
                                <AccordionTrigger className="text-lg">
                                    <div className="flex items-center gap-3">
                                        <Icon className="h-5 w-5 text-primary" />
                                        {title}
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="text-base text-muted-foreground prose dark:prose-invert prose-p:leading-relaxed">
                                    {value}
                                </AccordionContent>
                            </AccordionItem>
                        );
                    })}
                </Accordion>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
