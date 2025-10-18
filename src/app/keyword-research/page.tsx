import {
  Card,
  CardContent,
  CardDescription,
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
import { keywordResearchData } from '@/lib/mock-data';
import { Search } from 'lucide-react';

export default function KeywordResearchPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Keyword Research</CardTitle>
        <CardDescription>
          Discover new keywords and analyze their performance metrics.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search for keywords..." className="pl-10" />
        </div>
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
            {keywordResearchData.map((kw) => (
              <TableRow key={kw.keyword}>
                <TableCell className="font-medium">{kw.keyword}</TableCell>
                <TableCell className="text-right">
                  {kw.volume.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">${kw.cpc.toFixed(2)}</TableCell>
                <TableCell className="text-right">
                  {(kw.competition * 100).toFixed(0)}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
