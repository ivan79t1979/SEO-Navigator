'use client';

import { useActionState, useMemo, useState } from 'react';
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
import {
  AlertTriangle,
  Search,
  ArrowUp,
  ArrowDown,
  CheckCircle,
  Download,
  FileDown,
} from 'lucide-react';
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
import { Packer } from 'docx';
import { createDocFromCompetitorAnalysis } from '@/lib/competitor-doc-export';
import type { CompetitorMetric } from '@/ai/flows/generate-competitor-analysis';
import { useSettings } from '@/context/settings-context';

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

type SortKey = keyof Omit<CompetitorMetric, 'strategy'>;
type SortDirection = 'asc' | 'desc';

export default function CompetitorAnalysisPage() {
  const { settings } = useSettings();
  const initialState: CompetitorAnalysisFormState = { message: '' };
  const [state, formAction] = useActionState(
    getCompetitorAnalysis,
    initialState
  );
  const { pending } = useFormStatus();

  const [sortConfig, setSortConfig] = useState<{
    key: SortKey;
    direction: SortDirection;
  }>({ key: 'authority', direction: 'desc' });

  const sortedCompetitors = useMemo(() => {
    if (!state.data?.competitors) {
      return [];
    }
    const sorted = [...state.data.competitors];
    sorted.sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortConfig.direction === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return sorted;
  }, [state.data?.competitors, sortConfig]);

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
      <ArrowUp className="inline-block ml-1 h-3 w-3" />
    ) : (
      <ArrowDown className="inline-block ml-1 h-3 w-3" />
    );
  };
  
  const getDomain = () => {
    return state.domain || 'competitor-analysis';
  }
  
  const exportToCSV = () => {
    const headers = ['Domain', 'Authority', 'Keywords', 'Backlinks', 'Strategy'];
    const csvRows = [
      headers.join(','),
      ...sortedCompetitors.map(row => 
        [row.domain, row.authority, row.keywords, row.backlinks, `"${row.strategy}"`].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvRows], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, `${getDomain()}-competitors.csv`);
  };

  const exportToXLSX = () => {
    const worksheet = XLSX.utils.json_to_sheet(sortedCompetitors.map(c => ({
        'Domain': c.domain,
        'Authority': c.authority,
        'Keywords': c.keywords,
        'Backlinks': c.backlinks,
        'Strategy': c.strategy
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Competitors');
    XLSX.writeFile(workbook, `${getDomain()}-competitors.xlsx`);
  };

  const exportToPDF = () => {
    if (!state.data) return;
    const doc = new jsPDF();
    const domain = getDomain();
    doc.text(`Competitor Analysis for "${domain}"`, 14, 16);
    
    doc.text('Top Competitors', 14, 28);
    (doc as any).autoTable({
        head: [['Domain', 'Authority', 'Keywords', 'Backlinks']],
        body: sortedCompetitors.map(c => [c.domain, c.authority, c.keywords.toLocaleString(), c.backlinks.toLocaleString()]),
        startY: 32,
    });
    
    const finalY = (doc as any).lastAutoTable.finalY || 10;
    doc.text('Actionable Steps', 14, finalY + 10);
    doc.setFontSize(10);
    
    const splitSteps = doc.splitTextToSize(state.data.actionableSteps.map(step => `- ${step}`).join('\n'), 180);
    doc.text(splitSteps, 14, finalY + 16);

    doc.save(`${domain}-competitor-analysis.pdf`);
  };

  const exportToDOCX = async () => {
    if (!state.data) return;
    const doc = createDocFromCompetitorAnalysis(state.data, getDomain());
    const blob = await Packer.toBlob(doc);
    saveAs(blob, `competitor-analysis-${getDomain()}.docx`);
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
    <Card>
      <form action={formAction}>
        <input type="hidden" name="country" value={settings.targetCountry} />
        <CardHeader>
          <CardTitle>Competitor Analysis</CardTitle>
          <CardDescription>
            Enter a domain to uncover top competitors, their SEO strategies, and
            how you can win.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              name="domain"
              placeholder="Enter a domain or URL (e.g., yoursite.com)"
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

          {state.data && (
            <div className="mt-6">
                <CardHeader className="flex flex-row items-start justify-between -mx-6 -mt-6 mb-2">
                    <div>
                        <CardTitle>Analysis for {getDomain()}</CardTitle>
                        <CardDescription>
                            Found {sortedCompetitors.length} competitors.
                        </CardDescription>
                    </div>
                    <div className="flex gap-2">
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
                            <DropdownMenuItem onClick={exportToXLSX}>Download Table as XLSX</DropdownMenuItem>
                            <DropdownMenuItem onClick={exportToCSV}>Download Table as CSV</DropdownMenuItem>
                        </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </CardHeader>

                {sortedCompetitors.length > 0 && (
                    <Table>
                        <TableHeader>
                        <TableRow>
                            <TableHead>
                            <Button
                                variant="ghost"
                                onClick={() => requestSort('domain')}
                                className="px-0"
                            >
                                Domain {getSortIcon('domain')}
                            </Button>
                            </TableHead>
                            <TableHead>
                            <Button
                                variant="ghost"
                                onClick={() => requestSort('authority')}
                                className="px-0"
                            >
                                Authority {getSortIcon('authority')}
                            </Button>
                            </TableHead>
                            <TableHead>
                            <Button
                                variant="ghost"
                                onClick={() => requestSort('keywords')}
                                className="px-0"
                            >
                                Keywords {getSortIcon('keywords')}
                            </Button>
                            </TableHead>
                            <TableHead>
                            <Button
                                variant="ghost"
                                onClick={() => requestSort('backlinks')}
                                className="px-0"
                            >
                                Backlinks {getSortIcon('backlinks')}
                            </Button>
                            </TableHead>
                        </TableRow>
                        </TableHeader>
                        <TableBody>
                        {sortedCompetitors.map((competitor) => (
                            <TableRow key={competitor.domain}>
                            <TableCell>
                                <div className="font-medium">{competitor.domain}</div>
                                <div className="text-xs text-muted-foreground">{competitor.strategy}</div>
                            </TableCell>
                            <TableCell className="text-center">
                                {competitor.authority}
                            </TableCell>
                            <TableCell className="text-center">
                                {competitor.keywords.toLocaleString()}
                            </TableCell>
                            <TableCell className="text-center">
                                {competitor.backlinks.toLocaleString()}
                            </TableCell>
                            </TableRow>
                        ))}
                        </TableBody>
                    </Table>
                )}
                {state.data.actionableSteps && state.data.actionableSteps.length > 0 && (
                    <Card className="mt-6 bg-secondary/50">
                        <CardHeader>
                        <CardTitle>Actionable Steps to Compete</CardTitle>
                        <CardDescription>
                            Here are some AI-suggested strategies to improve your
                            rankings against these competitors.
                        </CardDescription>
                        </CardHeader>
                        <CardContent>
                        <ul className="space-y-3">
                            {state.data.actionableSteps.map((step, index) => (
                            <li key={index} className="flex items-start gap-3">
                                <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                                <span className="text-sm">{step}</span>
                            </li>
                            ))}
                        </ul>
                        </CardContent>
                    </Card>
                )}
            </div>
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
