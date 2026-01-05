import type { MetricKey, MetricOption } from '../types';
import { METRIC_OPTIONS } from '../types';

interface Props {
  selectedMetrics: MetricKey[];
  onSelectionChange: (metrics: MetricKey[]) => void;
}

export function MetricSelector({ selectedMetrics, onSelectionChange }: Props) {
  const handleToggle = (key: MetricKey) => {
    if (selectedMetrics.includes(key)) {
      onSelectionChange(selectedMetrics.filter((m) => m !== key));
    } else {
      onSelectionChange([...selectedMetrics, key]);
    }
  };

  const presets = {
    'Revenue & Expenses': ['total_revenue', 'total_expenses', 'revenue_less_expenses'] as MetricKey[],
    'Assets & Liabilities': ['total_assets_eoy', 'total_liabilities_eoy', 'net_assets_eoy'] as MetricKey[],
    'Revenue Sources': ['contributions_grants', 'program_service_revenue', 'gross_receipts'] as MetricKey[],
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Select Metrics to Display
      </label>

      {/* Preset buttons */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(presets).map(([name, metrics]) => (
          <button
            key={name}
            onClick={() => onSelectionChange(metrics)}
            className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            {name}
          </button>
        ))}
        <button
          onClick={() => onSelectionChange(METRIC_OPTIONS.map((m) => m.key))}
          className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-100"
        >
          All Metrics
        </button>
      </div>

      {/* Individual metric checkboxes */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {METRIC_OPTIONS.map((option: MetricOption) => (
          <label
            key={option.key}
            className="flex items-center gap-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selectedMetrics.includes(option.key)}
              onChange={() => handleToggle(option.key)}
              className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
            />
            <span className="text-sm">{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
