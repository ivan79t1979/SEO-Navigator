'use client';

import { useActionState, useMemo, useState, useEffect } from 'react';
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
import {
  AlertTriangle,
  Search,
  ArrowUp,
  ArrowDown,
  Download,
  FileDown,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { KeywordIdea } from '@/ai/flows/generate-keyword-ideas';
import { useSettings } from '@/context/settings-context';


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
  const { settings } = useSettings();
  const initialState: KeywordResearchFormState = { message: '' };
  const [state, formAction] = useActionState(getKeywordIdeas, initialState);
  const { pending } = useFormStatus();

  const [currentTopic, setCurrentTopic] = useState('');

  const [sortConfig, setSortConfig] = useState<{
    key: SortKey;
    direction: SortDirection;
  }>({ key: 'volume', direction: 'desc' });

  const sortedKeywords = useMemo(() => {
    if (!state.data?.keywords) {
      return [];
    }
    const sorted = [...state.data.keywords];
    sorted.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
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
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="inline-block ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="inline-block ml-2 h-4 w-4" />
    );
  };
  
  const getTopic = () => {
    return currentTopic || 'keyword-research';
  }

  const exportToCSV = () => {
    const headers = ['Keyword', 'Search Volume', 'Est. CPC (USD)', 'Competition'];
    const csvRows = [
      headers.join(','),
      ...sortedKeywords.map(row => 
        [row.keyword, row.volume, row.cpc, row.competition].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${getTopic()}-keywords.csv`);
  };

  const exportToXLSX = () => {
    const worksheet = XLSX.utils.json_to_sheet(sortedKeywords.map(kw => ({
        'Keyword': kw.keyword,
        'Search Volume': kw.volume,
        'Est. CPC (USD)': kw.cpc,
        'Competition': (kw.competition * 100).toFixed(0) + '%'
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Keywords');
    XLSX.writeFile(workbook, `${getTopic()}-keywords.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text(`Keyword Research for "${getTopic()}"`, 14, 16);
    (doc as any).autoTable({
        head: [['Keyword', 'Search Volume', 'Est. CPC (USD)', 'Competition']],
        body: sortedKeywords.map(kw => [kw.keyword, kw.volume.toLocaleString(), `$${kw.cpc.toFixed(2)}`, `${(kw.competition * 100).toFixed(0)}%`]),
        startY: 20,
    });
    doc.save(`${getTopic()}-keywords.pdf`);
  };

  const handleFormAction = (formData: FormData) => {
    const topic = formData.get('topic') as string;
    setCurrentTopic(topic);
    formAction(formData);
  }

  const handleExport = () => {
    switch (settings.defaultExportFormat) {
      case 'pdf':
        exportToPDF();
        break;
      case 'xlsx':
        exportToXLSX();
        break;
      case 'csv':
        exportToCSV();
        break;
      default:
        exportToCSV();
    }
  }


  return (
    <Card>
      <form action={handleFormAction}>
        <input type="hidden" name="country" value={settings.targetCountry} />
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
            <Card className="mt-6">
              <CardHeader className="flex flex-row items-start justify-between">
                <div>
                  <CardTitle>Keyword Results for "{getTopic()}"</CardTitle>
                  <CardDescription>
                    Found {sortedKeywords.length} keywords.
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={handleExport} type="button">
                        <FileDown className="mr-2 h-4 w-4" />
                        Export as {settings.defaultExportFormat.toUpperCase()}
                    </Button>
                    <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon">
                        <Download className="h-4 w-4" />
                        <span className="sr-only">Download options</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={exportToCSV}>
                        Download as CSV
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={exportToXLSX}>
                        Download as XLSX
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={exportToPDF}>
                        Download as PDF
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => requestSort('keyword')}
                          className="px-0"
                        >
                          Keyword {getSortIcon('keyword')}
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => requestSort('volume')}
                          className="px-0"
                        >
                          Search Volume {getSortIcon('volume')}
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button variant="ghost" onClick={() => requestSort('cpc')} className="px-0">
                          Est. CPC (USD) {getSortIcon('cpc')}
                        </Button>
                      </TableHead>
                      <TableHead>
                        <Button
                          variant="ghost"
                          onClick={() => requestSort('competition')}
                          className="px-0"
                        >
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
              </CardContent>
            </Card>
          )}
          {state.message === 'Success' &&
            !state.data?.keywords?.length &&
            !pending && (
              <Alert>
                <AlertTitle>No Results</AlertTitle>
                <AlertDescription>
                  The AI couldn't find any keyword ideas for that topic. Please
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
