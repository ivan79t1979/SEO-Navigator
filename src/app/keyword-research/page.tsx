'use client';

import { useActionState, useMemo, useState } from 'react';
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
import { AlertTriangle, Search, ArrowUp, ArrowDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { GenerateKeywordIdeasOutput } from '@/ai/flows/generate-keyword-ideas';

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

type SortKey = 'keyword' | 'volume' | 'cpc' | 'competition';
type SortDirection = 'asc' | 'desc';

export default function KeywordResearchPage() {
  const initialState: KeywordResearchFormState = { message: '' };
  const [state, formAction] = useActionState(getKeywordIdeas, initialState);
  const { pending } = useFormStatus();

  const [sortConfig, setSortConfig] = useState<{ key: SortKey; direction: SortDirection }>({ key: 'volume', direction: 'desc' });

  const sortedKeywords = useMemo(() => {
    if (!state.data?.keywords) {
      return [];
    }
    const sorted = [...state.data.keywords];
    sorted.sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return sorted;
  }, [state.data?.keywords, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SortKey) => {
    if (sortConfig.key !== key) {
      return null;
    }
    return sortConfig.direction === 'asc' ? <ArrowUp className="inline-block ml-2 h-4 w-4" /> : <ArrowDown className="inline-block ml-2 h-4 w-4" />;
  };
  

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
        <CardContent>
          <div className="relative mb-6">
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
                {state.issues?.[0] || 'An error occurred.'}
              </AlertDescription>
            </Alert>
          )}

          {pending && <ResultsSkeleton />}

          {sortedKeywords.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('keyword')}>
                      Keyword {getSortIcon('keyword')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('volume')}>
                      Search Volume {getSortIcon('volume')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('cpc')}>
                      Est. CPC (USD) {getSortIcon('cpc')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('competition')}>
                      Competition {getSortIcon('competition')}
                    </Button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedKeywords.map((kw) => (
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
