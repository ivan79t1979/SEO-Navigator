'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  getRankTracking,
  RankTrackingFormState,
  RankTrackingResultWithChange,
} from './actions';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { Packer } from 'docx';
import { createDocFromRankTracker } from '@/lib/rank-tracker-doc-export';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Download,
  FileDown,
  Minus,
  Search,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useSettings } from '@/context/settings-context';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Tracking...' : 'Track Keywords'}
    </Button>
  );
}

function ResultsSkeleton() {
  return (
    <div className="space-y-2 mt-6">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

type SortKey = keyof RankTrackingResultWithChange;
type SortDirection = 'asc' | 'desc';

const LOCAL_STORAGE_KEY_INPUTS = 'rankTrackerKeywords';
const LOCAL_STORAGE_KEY_STATE = 'rankTrackerState';

export default function RankTrackerPage() {
  const { settings } = useSettings();
  const initialState: RankTrackingFormState = { message: '' };

  const [storedState, setStoredState] = useState(initialState);
  
  useEffect(() => {
    try {
      const savedState = localStorage.getItem(LOCAL_STORAGE_KEY_STATE);
      if (savedState) {
        setStoredState(JSON.parse(savedState));
      }
    } catch (error) {
      console.error("Failed to load state from local storage", error);
    }
  }, []);

  const [state, formAction] = useActionState(getRankTracking, storedState);
  const { pending } = useFormStatus();

  const [domain, setDomain] = useState('');
  const [keywords, setKeywords] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_INPUTS);
      if (saved) {
        const { domain, keywords } = JSON.parse(saved);
        setDomain(domain || '');
        setKeywords(keywords || '');
      }
    } catch (error) {
      console.error("Failed to load from local storage", error);
    }
  }, []);
  
  useEffect(() => {
    try {
      if (state.message === "Success") {
        localStorage.setItem(LOCAL_STORAGE_KEY_STATE, JSON.stringify(state));
      }
    } catch (error) {
       console.error("Failed to save state to local storage", error);
    }
  }, [state]);

  const handleFormAction = (formData: FormData) => {
    const domainValue = formData.get('domain') as string;
    const keywordsValue = formData.get('keywords') as string;
    
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_INPUTS, JSON.stringify({ domain: domainValue, keywords: keywordsValue }));
    } catch (error) {
      console.error("Failed to save to local storage", error);
    }
    
    formAction(formData);
  };


  const [sortConfig, setSortConfig] = useState<{
    key: SortKey;
    direction: SortDirection;
  }>({ key: 'position', direction: 'asc' });

  const sortedResults = useMemo(() => {
    if (!state.data?.results) {
      return [];
    }
    const sorted = [...state.data.results];
    sorted.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      // Handle nulls in position (unranked items go to the bottom)
      if (sortConfig.key === 'position') {
        if (aValue === null) return 1;
        if (bValue === null) return -1;
      }

      if (aValue === null || bValue === null) {
          return 0;
      }

      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }

      return 0;
    });
    return sorted;
  }, [state.data?.results, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SortKey) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="inline-block ml-1 h-3 w-3" />
    ) : (
      <ArrowDown className="inline-block ml-1 h-3 w-3" />
    );
  };

  const getChangeIcon = (change: number | null) => {
    if (change === null) return <Minus className="h-3 w-3" />;
    if (change > 0) return <ArrowUp className="h-3 w-3 text-red-500" />;
    if (change < 0) return <ArrowDown className="h-3 w-3 text-emerald-500" />;
    return <Minus className="h-3 w-3" />;
  };

  const getChangeText = (change: number | null) => {
    if (change === null) return 'N/A';
    if (change === 101 || change === -101) return 'New/Dropped';
    return Math.abs(change).toString();
  };
  
  const getDomain = () => {
    return state.data?.domain || "rank-tracker";
  }

  const exportToCSV = () => {
    const headers = ['Keyword', 'URL', 'Position', 'Change'];
    const csvRows = [
      headers.join(','),
      ...sortedResults.map(row => 
        [row.keyword, row.url || 'N/A', row.position ?? 'Not in top 100', row.change ?? 'N/A'].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${getDomain()}-rankings.csv`);
  };

  const exportToXLSX = () => {
    const worksheet = XLSX.utils.json_to_sheet(sortedResults.map(r => ({
        'Keyword': r.keyword,
        'URL': r.url || 'N/A',
        'Position': r.position ?? 'Not in top 100',
        'Change': r.change ?? 'N/A',
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Rankings');
    XLSX.writeFile(workbook, `${getDomain()}-rankings.xlsx`);
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const domain = getDomain();
    doc.text(`Rank Tracking for "${domain}"`, 14, 16);
    
    (doc as any).autoTable({
        head: [['Keyword', 'URL', 'Position', 'Change']],
        body: sortedResults.map(r => [
            r.keyword, 
            r.url || 'N/A', 
            r.position ?? 'Not in top 100', 
            getChangeText(r.change)
        ]),
        startY: 20,
        columnStyles: {
          1: { cellWidth: 60 }
        }
    });
    
    doc.save(`${domain}-rankings.pdf`);
  };

  const exportToDOCX = async () => {
    if (!state.data) return;
    const doc = createDocFromRankTracker(state.data, sortedResults);
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `rank-tracker-${getDomain()}.docx`);
  };
  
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
      case 'docx':
        exportToDOCX();
        break;
      default:
        exportToCSV();
    }
  }

  return (
    <div className="space-y-8">
      <Card>
        <form action={handleFormAction}>
          <CardHeader>
            <CardTitle>Rank Tracker</CardTitle>
            <CardDescription>
              Enter your domain and a list of keywords to track their current
              position on Google.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="domain">Domain</Label>
              <Input
                id="domain"
                name="domain"
                placeholder="yourdomain.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="keywords">Keywords (one per line)</Label>
              <Textarea
                id="keywords"
                name="keywords"
                placeholder="ai seo tools&#10;best react framework&#10;nextjs tutorial"
                className="h-32"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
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
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>
      
      {pending && (
        <Card>
            <CardHeader>
                <CardTitle>Tracking positions...</CardTitle>
            </CardHeader>
            <CardContent>
                <ResultsSkeleton />
            </CardContent>
        </Card>
      )}

      {state.data && sortedResults.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Keyword Positions for {state.data.domain}</CardTitle>
                <CardDescription>
                Detailed tracking of your most important keywords.
                </CardDescription>
            </div>
            <div className='flex items-center gap-2'>
                <Button variant="outline" onClick={handleExport}>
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
                    <DropdownMenuItem onClick={exportToDOCX}>Download as DOCX</DropdownMenuItem>
                    <DropdownMenuItem onClick={exportToPDF}>Download as PDF</DropdownMenuItem>
                    <DropdownMenuItem onClick={exportToXLSX}>Download as XLSX</DropdownMenuItem>
                    <DropdownMenuItem onClick={exportToCSV}>Download as CSV</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('keyword')} className="px-0">
                      Keyword {getSortIcon('keyword')}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button variant="ghost" onClick={() => requestSort('url')} className="px-0">
                        URL {getSortIcon('url')}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">
                     <Button variant="ghost" onClick={() => requestSort('position')} className="px-0">
                        Position {getSortIcon('position')}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">
                     <Button variant="ghost" onClick={() => requestSort('change')} className="px-0">
                        Change {getSortIcon('change')}
                    </Button>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedResults.map((item) => (
                  <TableRow key={item.keyword}>
                    <TableCell className="font-medium">{item.keyword}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                            {item.url.length > 50 ? `${item.url.slice(0, 50)}...` : item.url}
                        </a>
                      ) : (
                        'N/A'
                      )}
                    </TableCell>
                    <TableCell className="text-right font-semibold">
                      {item.position ?? 'Not in top 100'}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={`flex items-center justify-end gap-1 ${
                          item.change !== null && item.change > 0
                            ? 'text-red-500'
                            : item.change !== null && item.change < 0
                            ? 'text-emerald-500'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {getChangeIcon(item.change)}
                        {getChangeText(item.change)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

       {state.message === 'Success' && !sortedResults.length && !pending && (
          <Alert>
            <Search className="h-4 w-4" />
            <AlertTitle>No Results</AlertTitle>
            <AlertDescription>
              The AI couldn't track rankings for the provided keywords.
            </AlertDescription>
          </Alert>
        )}
    </div>
  );
}

    