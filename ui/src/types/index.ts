export interface Organization {
  ein: string;
  name: string;
  state: string | null;
  formation_year: number | null;
  mission: string | null;
}

export interface Filing {
  id: number;
  ein: string;
  tax_year: number;
  tax_period_begin: string | null;
  tax_period_end: string | null;
  source_file: string | null;

  // Revenue metrics
  total_revenue: number | null;
  contributions_grants: number | null;
  program_service_revenue: number | null;
  investment_income: number | null;
  other_revenue: number | null;
  gross_receipts: number | null;

  // Expense metrics
  total_expenses: number | null;
  program_expenses: number | null;
  management_expenses: number | null;
  fundraising_expenses: number | null;

  // Net income
  revenue_less_expenses: number | null;

  // Assets (end of year)
  total_assets_eoy: number | null;
  total_liabilities_eoy: number | null;
  net_assets_eoy: number | null;

  // Assets (beginning of year)
  total_assets_boy: number | null;
  total_liabilities_boy: number | null;
  net_assets_boy: number | null;
}

export interface FilingWithOrg extends Filing {
  org_name: string;
}

export type MetricKey =
  | 'total_revenue'
  | 'total_expenses'
  | 'revenue_less_expenses'
  | 'total_assets_eoy'
  | 'total_liabilities_eoy'
  | 'net_assets_eoy'
  | 'contributions_grants'
  | 'program_service_revenue'
  | 'gross_receipts';

export interface MetricOption {
  key: MetricKey;
  label: string;
  format: 'currency' | 'number';
}

export const METRIC_OPTIONS: MetricOption[] = [
  { key: 'total_revenue', label: 'Total Revenue', format: 'currency' },
  { key: 'total_expenses', label: 'Total Expenses', format: 'currency' },
  { key: 'revenue_less_expenses', label: 'Net Income', format: 'currency' },
  { key: 'total_assets_eoy', label: 'Total Assets', format: 'currency' },
  { key: 'total_liabilities_eoy', label: 'Total Liabilities', format: 'currency' },
  { key: 'net_assets_eoy', label: 'Net Assets', format: 'currency' },
  { key: 'contributions_grants', label: 'Contributions & Grants', format: 'currency' },
  { key: 'program_service_revenue', label: 'Program Service Revenue', format: 'currency' },
  { key: 'gross_receipts', label: 'Gross Receipts', format: 'currency' },
];
