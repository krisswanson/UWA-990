import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { FilingWithOrg, MetricKey } from '../types';
import { METRIC_OPTIONS } from '../types';

interface Props {
  filings: FilingWithOrg[];
  selectedMetrics: MetricKey[];
  selectedEins: string[];
}

const COLORS = [
  '#2563eb', // blue
  '#dc2626', // red
  '#16a34a', // green
  '#9333ea', // purple
  '#ea580c', // orange
  '#0891b2', // cyan
  '#c026d3', // fuchsia
  '#65a30d', // lime
];

function formatCurrency(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  } else if (Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return `$${value.toLocaleString()}`;
}

function formatTooltipValue(value: number): string {
  return `$${value.toLocaleString()}`;
}

export function GrowthChart({ filings, selectedMetrics, selectedEins }: Props) {
  if (filings.length === 0 || selectedMetrics.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg border border-gray-200">
        <p className="text-gray-500">
          Select organizations and metrics to display chart
        </p>
      </div>
    );
  }

  // Group filings by year and prepare chart data
  const yearMap = new Map<number, Record<string, number | null>>();

  filings.forEach((filing) => {
    if (!yearMap.has(filing.tax_year)) {
      yearMap.set(filing.tax_year, { year: filing.tax_year });
    }
    const yearData = yearMap.get(filing.tax_year)!;

    selectedMetrics.forEach((metric) => {
      const key = `${filing.ein}_${metric}`;
      yearData[key] = filing[metric] as number | null;
    });
  });

  const chartData = Array.from(yearMap.values()).sort(
    (a, b) => (a.year as number) - (b.year as number)
  );

  // Generate lines for each org/metric combination
  const lines: { key: string; name: string; color: string }[] = [];
  let colorIndex = 0;

  selectedEins.forEach((ein) => {
    const org = filings.find((f) => f.ein === ein);
    const orgName = org?.org_name || ein;

    selectedMetrics.forEach((metric) => {
      const metricLabel = METRIC_OPTIONS.find((m) => m.key === metric)?.label || metric;
      const key = `${ein}_${metric}`;
      const name = selectedEins.length > 1 ? `${orgName} - ${metricLabel}` : metricLabel;

      lines.push({
        key,
        name,
        color: COLORS[colorIndex % COLORS.length],
      });
      colorIndex++;
    });
  });

  return (
    <div className="h-96">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="year" />
          <YAxis tickFormatter={formatCurrency} />
          <Tooltip
            formatter={(value) => formatTooltipValue(value as number)}
            labelFormatter={(label) => `Tax Year: ${label}`}
          />
          <Legend />
          {lines.map((line) => (
            <Line
              key={line.key}
              type="monotone"
              dataKey={line.key}
              name={line.name}
              stroke={line.color}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
