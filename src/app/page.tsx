"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  ArrowUp,
  FileText,
  KeyRound,
  LineChart,
  Users,
} from 'lucide-react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { CartesianGrid, Line, XAxis, YAxis, LineChart as RechartsLineChart } from 'recharts';
import { recentAudits, rankingProgress } from '@/lib/mock-data';
import { useEffect, useState } from 'react';

const iconMap = {
  'Keywords Tracked': KeyRound,
  'Avg. Position': LineChart,
  'Top Competitor': Users,
  'Audit Score': FileText,
};

type SummaryMetric = {
  title: string;
  value: string;
  change: string;
  changeText: string;
};


export default function DashboardPage() {
    const [summaryMetrics, setSummaryMetrics] = useState<SummaryMetric[]>([
      { title: 'Keywords Tracked', value: '0', change: '', changeText: 'via Rank Tracker' },
      { title: 'Avg. Position', value: 'N/A', change: '', changeText: 'via Rank Tracker' },
      { title: 'Top Competitor', value: 'N/A', change: '', changeText: 'via Competitor Analysis' },
      { title: 'Audit Score', value: 'N/A', change: '', changeText: 'via On-Page Audit' },
    ]);

    useEffect(() => {
        try {
            const rankTrackerData = localStorage.getItem('rankTrackerKeywords');
            if (rankTrackerData) {
                const { keywords } = JSON.parse(rankTrackerData);
                const keywordList = keywords.split('\n').filter((k: string) => k.trim() !== '');
                setSummaryMetrics(prev => prev.map(m => m.title === 'Keywords Tracked' ? {...m, value: keywordList.length.toString()} : m));
            }

            const rankTrackerResults = localStorage.getItem('rankTrackerState');
             if (rankTrackerResults) {
                const { data } = JSON.parse(rankTrackerResults);
                if (data?.results) {
                    const positions = data.results.map((r: any) => r.position).filter((p: any) => p !== null);
                    if (positions.length > 0) {
                        const avgPosition = positions.reduce((a: number, b: number) => a + b, 0) / positions.length;
                        setSummaryMetrics(prev => prev.map(m => m.title === 'Avg. Position' ? {...m, value: avgPosition.toFixed(1)} : m));
                    }
                }
            }

        } catch (e) {
            console.error("Failed to parse dashboard data from localStorage", e);
        }
    }, [])

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryMetrics.map((metric) => {
          const Icon = iconMap[metric.title as keyof typeof iconMap] || KeyRound;
          return (
            <Card key={metric.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {metric.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metric.value}</div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                    {metric.change && (
                        <span className="text-emerald-500 flex items-center">
                            <ArrowUp className="h-3 w-3" /> {metric.change}
                        </span>
                    )}
                  {metric.changeText}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Ranking Progress (Demo)</CardTitle>
            <CardDescription>
              Your average keyword ranking over the last 6 months. This is demo data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-[300px] w-full">
              <RechartsLineChart data={rankingProgress} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis reversed tickLine={false} axisLine={false} tickMargin={8} domain={[1, 'dataMax']} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <Line
                  dataKey="rank"
                  type="monotone"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={true}
                />
              </RechartsLineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Audits (Demo)</CardTitle>
            <CardDescription>
              A summary of your latest on-page SEO audits. This is demo data.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Domain</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentAudits.map((audit) => (
                  <TableRow key={audit.domain}>
                    <TableCell>
                      <div className="font-medium">{audit.domain}</div>
                      <div className="text-sm text-muted-foreground">
                        {audit.date}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge
                        variant={audit.score > 85 ? 'default' : 'secondary'}
                        className={
                          audit.score > 85
                            ? 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30'
                            : audit.score > 60
                            ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30'
                            : 'bg-red-500/20 text-red-500 border-red-500/30'
                        }
                      >
                        {audit.score}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
