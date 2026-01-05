import type { FilingWithOrg, MetricKey } from '../types';
import { METRIC_OPTIONS } from '../types';

interface Props {
  filings: FilingWithOrg[];
  selectedMetrics: MetricKey[];
}

function formatCurrency(value: number | null): string {
  if (value === null) return '-';
  return `$${value.toLocaleString()}`;
}

export function DataTable({ filings, selectedMetrics }: Props) {
  if (filings.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No data to display. Select organizations above.
      </div>
    );
  }

  const metricLabels = selectedMetrics.map(
    (key) => METRIC_OPTIONS.find((m) => m.key === key)?.label || key
  );

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Organization
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              EIN
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tax Year
            </th>
            {metricLabels.map((label) => (
              <th
                key={label}
                className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filings.map((filing, index) => (
            <tr key={`${filing.ein}-${filing.tax_year}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                {filing.org_name}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                {filing.ein}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                {filing.tax_year}
              </td>
              {selectedMetrics.map((metric) => (
                <td
                  key={metric}
                  className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 text-right"
                >
                  {formatCurrency(filing[metric] as number | null)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
