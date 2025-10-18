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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { CartesianGrid, Line, XAxis, YAxis, LineChart as RechartsLineChart } from 'recharts';
import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { rankingProgress, rankTrackingData } from '@/lib/mock-data';

export default function RankTrackerPage() {
  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Ranking Progress</CardTitle>
          <CardDescription>
            An overview of your average keyword ranking over the last 6 months.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={{}} className="h-[350px] w-full">
            <RechartsLineChart data={rankingProgress} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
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
                dot={{ r: 4 }}
              />
            </RechartsLineChart>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Keyword Positions</CardTitle>
          <CardDescription>
            Detailed tracking of your most important keywords.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Keyword</TableHead>
                <TableHead>URL</TableHead>
                <TableHead className="text-right">Position</TableHead>
                <TableHead className="text-right">Change</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rankTrackingData.map((item) => (
                <TableRow key={item.keyword}>
                  <TableCell className="font-medium">{item.keyword}</TableCell>
                  <TableCell className="text-muted-foreground">{item.url}</TableCell>
                  <TableCell className="text-right font-semibold">{item.position}</TableCell>
                  <TableCell className="text-right">
                    <span className={`flex items-center justify-end gap-1 ${
                        item.change > 0 ? 'text-emerald-500' : item.change < 0 ? 'text-red-500' : 'text-muted-foreground'
                    }`}>
                        {item.change > 0 && <ArrowUp className="h-3 w-3" />}
                        {item.change < 0 && <ArrowDown className="h-3 w-3" />}
                        {item.change === 0 && <Minus className="h-3 w-3" />}
                        {Math.abs(item.change)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
