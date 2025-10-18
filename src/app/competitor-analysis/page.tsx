'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { getCompetitorAnalysis, CompetitorAnalysisFormState } from './actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Search } from 'lucide-react';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Analyzing...' : 'Analyze'}
    </Button>
  );
}

function ResultsSkeleton() {
  return (
    <div className="space-y-2 mt-6">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export default function CompetitorAnalysisPage() {
  const initialState: CompetitorAnalysisFormState = { message: '' };
  const [state, formAction] = useActionState(
    getCompetitorAnalysis,
    initialState
  );
  const { pending } = useFormStatus();

  return (
    <Card>
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Competitor Analysis</CardTitle>
          <CardDescription>
            Enter a domain to uncover its top competitors and their SEO
            strategies.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="domain"
              placeholder="Enter a domain (e.g., yoursite.com)"
              className="pl-10"
            />
          </div>
          {state.message === 'Error' && (
            <Alert variant="destructive" className="mt-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {state.issues?.[0] || 'An error occurred.'}
              </AlertDescription>
            </Alert>
          )}

          {pending && <ResultsSkeleton />}

          {state.data?.competitors && state.data.competitors.length > 0 && (
            <Table className="mt-6">
              <TableHeader>
                <TableRow>
                  <TableHead>Domain</TableHead>
                  <TableHead className="text-right">Authority</TableHead>
                  <TableHead className="text-right">
                    Organic Keywords
                  </TableHead>
                  <TableHead className="text-right">Backlinks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.data.competitors.map((competitor) => (
                  <TableRow key={competitor.domain}>
                    <TableCell className="font-medium">
                      {competitor.domain}
                    </TableCell>
                    <TableCell className="text-right">
                      {competitor.authority}
                    </TableCell>
                    <TableCell className="text-right">
                      {competitor.keywords.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      {competitor.backlinks.toLocaleString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {state.message === 'Success' &&
            !state.data?.competitors?.length &&
            !pending && (
              <Alert className="mt-4">
                <AlertTitle>No Results</AlertTitle>
                <AlertDescription>
                  The AI couldn't find any competitors for that domain. Please
                  try a different one.
                </AlertDescription>
              </Alert>
            )}
        </CardContent>
        <CardFooter>
          <SubmitButton />
        </CardFooter>
      </form>
    </Card>
  );
}
