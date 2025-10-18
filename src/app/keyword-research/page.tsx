'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getKeywordIdeas, KeywordResearchFormState } from './actions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Search } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Searching...' : 'Get Ideas'}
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

export default function KeywordResearchPage() {
  const initialState: KeywordResearchFormState = { message: '' };
  const [state, formAction] = useActionState(getKeywordIdeas, initialState);
  const { pending } = useFormStatus();

  return (
    <Card>
      <form action={formAction}>
        <CardHeader>
          <CardTitle>Keyword Research</CardTitle>
          <CardDescription>
            Enter a topic or seed keyword to discover new keywords and analyze
            their performance metrics.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="topic"
              placeholder="e.g., 'ai seo tools'"
              className="pl-10"
              required
            />
          </div>
          {state.message === 'Error' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {state.issues?.[0] || state.message}
              </AlertDescription>
            </Alert>
          )}

          {pending && <ResultsSkeleton />}

          {state.data?.keywords && state.data.keywords.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Keyword</TableHead>
                  <TableHead className="text-right">Search Volume</TableHead>
                  <TableHead className="text-right">Est. CPC (USD)</TableHead>
                  <TableHead className="text-right">Competition</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {state.data.keywords.map((kw) => (
                  <TableRow key={kw.keyword}>
                    <TableCell className="font-medium">{kw.keyword}</TableCell>
                    <TableCell className="text-right">
                      {kw.volume.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right">
                      ${kw.cpc.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {(kw.competition * 100).toFixed(0)}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
           {state.message === 'Success' && !state.data?.keywords?.length && !pending && (
            <Alert>
              <AlertTitle>No Results</AlertTitle>
              <AlertDescription>
                The AI couldn't find any keyword ideas for that topic. Please try a different one.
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
