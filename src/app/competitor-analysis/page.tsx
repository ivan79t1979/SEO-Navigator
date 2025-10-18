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
import { competitorAnalysisData } from '@/lib/mock-data';
import { Search } from 'lucide-react';

export default function CompetitorAnalysisPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Competitor Analysis</CardTitle>
        <CardDescription>
          Analyze your competitors to uncover their SEO strategies.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Enter a competitor's domain..." className="pl-10" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Domain</TableHead>
              <TableHead className="text-right">Authority</TableHead>
              <TableHead className="text-right">Organic Keywords</TableHead>
              <TableHead className="text-right">Backlinks</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {competitorAnalysisData.map((competitor) => (
              <TableRow key={competitor.domain}>
                <TableCell className="font-medium">{competitor.domain}</TableCell>
                <TableCell className="text-right">{competitor.authority}</TableCell>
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
      </CardContent>
    </Card>
  );
}
