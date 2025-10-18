
"use client";

import { useRef, useState, useActionState, useEffect, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { auditUrl, AuditFormState, GenerateOnPageSeoRecommendationsOutput, generatePostsAction, GeneratePostsFormState } from "./actions";
import { Packer } from "docx";
import { saveAs } from "file-saver";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertTriangle, Download, FileText, Lightbulb, ListChecks, Pilcrow, Sparkles, MessageSquare, Mail, Instagram, Loader2, Check, Youtube } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

const formSchema = z.object({
  url: z.string().min(1, { message: "Please enter a valid URL or domain." }),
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

type SocialPlatform = 'instagram' | 'pinterest' | 'youtube' | 'email';

function SocialPostGeneratorButton({ platform, url, htmlContent }: { platform: SocialPlatform, url: string, htmlContent: string }) {
    const initialState: GeneratePostsFormState = { message: "" };
    const [state, formAction] = useActionState(generatePostsAction, initialState);
    const [isPending, startTransition] = useTransition();
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const platformDetails = {
        instagram: { icon: Instagram, label: "30 Instagram Posts" },
        pinterest: { icon: MessageSquare, label: "30 Pinterest Pins" },
        youtube: { icon: Youtube, label: "30 YouTube Shorts" },
        email: { icon: Mail, label: "Email Swipe Copy" },
    }

    const { icon: Icon, label } = platformDetails[platform];
    
    useEffect(() => {
        if (state.message === "Success" && state.data) {
            setIsDialogOpen(true);
        }
    }, [state]);

    const downloadTxt = () => {
        if (!state.data) return;
        const textContent = state.data.posts.join('\n\n---\n\n');
        const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
        saveAs(blob, `${platform}-posts-${new URL(url).hostname}.txt`);
    };

    const handleFormAction = (formData: FormData) => {
        startTransition(() => {
            formAction(formData);
        });
    }
    
    return (
        <form action={handleFormAction}>
            <input type="hidden" name="platform" value={platform} />
            <input type="hidden" name="url" value={url} />
            <input type="hidden" name="htmlContent" value={htmlContent} />
            <Button variant="outline" type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Icon className="mr-2 h-4 w-4" />}
                {isPending ? 'Generating...' : label}
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Generated {label}</DialogTitle>
                        <DialogDescription>
                            Here are the generated posts for {platform}. You can review them here and download them as a text file.
                        </DialogDescription>
                    </DialogHeader>
                    <ScrollArea className="h-96 w-full rounded-md border p-4">
                       <ul className="space-y-4">
                            {state.data?.posts.map((post, index) => (
                                <li key={index} className="border-b pb-4 last:border-b-0 last:pb-0">
                                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">{post}</p>
                                </li>
                            ))}
                        </ul>
                    </ScrollArea>
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button variant="outline">Close</Button>
                        </DialogClose>
                        <Button onClick={downloadTxt}>
                            <Download className="mr-2 h-4 w-4" /> Download Posts
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </form>
    );
}

export function AuditForm() {
  const initialState: AuditFormState = { message: "", data: undefined, issues: undefined };
  const [state, formAction] = useActionState(auditUrl, initialState);

  const [openAccordionItems, setOpenAccordionItems] = useState<string[]>(['titleTag', 'metaDescription']);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      url: "",
    },
  });
  
  const auditResultsRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const downloadDocx = async (data: GenerateOnPageSeoRecommendationsOutput, url: string) => {
    const doc = createDocFromAudit(data, new URL(url).hostname);
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `seo-audit-${new URL(url).hostname}.docx`);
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

   const downloadSocialIdeas = (ideas: string[], format: 'md' | 'txt', url: string) => {
    let content = '';
    if (format === 'md') {
      content = `# Social Post Ideas for ${new URL(url).hostname}\n\n`;
      content += ideas.map(idea => `- ${idea}`).join('\n');
    } else {
      content = ideas.join('\n\n');
    }
    const blob = new Blob([content], { type: format === 'md' ? "text/markdown;charset=utf-8" : "text/plain;charset=utf-8" });
    saveAs(blob, `social-post-ideas-${new URL(url).hostname}.${format}`);
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>On-Page SEO Audit</CardTitle>
          <CardDescription>
            Enter a URL or domain to get AI-powered on-page SEO recommendations.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form action={formAction} ref={formRef}>
            <CardContent>
              <FormItem>
                <FormLabel>URL or Domain</FormLabel>
                <FormControl>
                  <Input
                    placeholder="https://example.com/blog/my-post"
                    {...form.register("url")}
                  />
                </FormControl>
                {state.message === "Error" && state.issues && <FormMessage>{state.issues[0]}</FormMessage>}
              </FormItem>
            </CardContent>
            <CardFooter>
              <SubmitButton />
            </CardFooter>
          </form>
        </Form>
      </Card>

      {form.formState.isSubmitting && <RecommendationsSkeleton />}

      {state.message === "Error" && !state.issues && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Audit Failed</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      
      {state.data && (
        <>
          <Card ref={auditResultsRef}>
              <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                      <CardTitle>Audit Results for {new URL(state.data.url).hostname}</CardTitle>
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
                          <DropdownMenuItem onClick={() => downloadDocx(state.data!.seo, state.data!.url)}>
                              Download as DOCX
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => downloadMd(state.data!.seo, state.data!.url)}>
                              Download as MD
                          </DropdownMenuItem>
                      </DropdownMenuContent>
                  </DropdownMenu>
              </CardHeader>
              <CardContent>
                  <Accordion type="multiple" value={openAccordionItems} onValueChange={setOpenAccordionItems} className="w-full">
                      {Object.entries(state.data.seo).map(([key, value]) => {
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

          <Card>
            <CardHeader className="flex flex-row items-start justify-between">
                <div>
                    <CardTitle>Social Post Ideas</CardTitle>
                    <CardDescription>Get content ideas to share on your social channels.</CardDescription>
                </div>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download options</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => downloadSocialIdeas(state.data!.social.socialPostIdeas, 'txt', state.data!.url)}>
                            Download as TXT
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => downloadSocialIdeas(state.data!.social.socialPostIdeas, 'md', state.data!.url)}>
                            Download as MD
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardHeader>
            <CardContent className="text-base text-muted-foreground">
                <ul className="space-y-4">
                {state.data.social.socialPostIdeas.map((idea, index) => (
                    <li key={index} className="flex items-start gap-3">
                        <Check className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                        <span>{idea}</span>
                    </li>
                ))}
                </ul>
            </CardContent>
            <CardFooter className="flex-col items-start gap-4">
              <p className="text-sm font-medium">Generate more content:</p>
              <div className="flex flex-wrap gap-2">
                <SocialPostGeneratorButton platform="instagram" url={state.data.url} htmlContent={state.data.htmlContent} />
                <SocialPostGeneratorButton platform="pinterest" url={state.data.url} htmlContent={state.data.htmlContent} />
                <SocialPostGeneratorButton platform="youtube" url={state.data.url} htmlContent={state.data.htmlContent} />
                <SocialPostGeneratorButton platform="email" url={state.data.url} htmlContent={state.data.htmlContent} />
              </div>
            </CardFooter>
          </Card>
        </>
      )}
    </div>
  );
}
