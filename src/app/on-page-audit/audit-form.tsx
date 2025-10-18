"use client";

import { useFormState, useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { auditUrl, FormState } from "./actions";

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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, FileText, Lightbulb, ListChecks, Pilcrow, Sparkles } from "lucide-react";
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
  const [state, formAction] = useFormState(auditUrl, initialState);
  const { pending } = useFormStatus();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
    },
  });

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
        <Card>
            <CardHeader>
                <CardTitle>Audit Results for {new URL(form.getValues('url')).hostname}</CardTitle>
                <CardDescription>Recommendations to improve your on-page SEO.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="multiple" defaultValue={['titleTag', 'metaDescription']} className="w-full">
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
