import { useEffect, useState } from 'react';
import { getOrganizationCount, getFilingCount, getYearRange } from '../db/queries';

interface Stats {
  orgCount: number;
  filingCount: number;
  yearRange: { minYear: number; maxYear: number } | null;
}

export function DatabaseStats() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    try {
      const orgCount = getOrganizationCount();
      const filingCount = getFilingCount();
      const yearRange = getYearRange();
      setStats({ orgCount, filingCount, yearRange });
    } catch {
      setStats(null);
    }
  }, []);

  if (!stats) {
    return null;
  }

  if (stats.orgCount === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h3 className="font-medium text-yellow-800">No Data Found</h3>
        <p className="text-sm text-yellow-700 mt-1">
          Place your 990.db SQLite database file in the <code className="bg-yellow-100 px-1 rounded">ui/public/</code> directory and refresh the page.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-blue-600">{stats.orgCount.toLocaleString()}</div>
        <div className="text-sm text-gray-500">Organizations</div>
      </div>
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-green-600">{stats.filingCount.toLocaleString()}</div>
        <div className="text-sm text-gray-500">Total Filings</div>
      </div>
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-purple-600">
          {stats.yearRange ? `${stats.yearRange.minYear} - ${stats.yearRange.maxYear}` : '-'}
        </div>
        <div className="text-sm text-gray-500">Year Range</div>
      </div>
    </div>
  );
}
