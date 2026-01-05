import { useState, useEffect } from 'react';
import { initDatabase } from './db';
import { getFilingsByEins } from './db/queries';
import {
  OrganizationSelector,
  MetricSelector,
  GrowthChart,
  DataTable,
  DatabaseStats,
} from './components';
import type { Organization, FilingWithOrg, MetricKey } from './types';

function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrgs, setSelectedOrgs] = useState<Organization[]>([]);
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>([
    'total_revenue',
    'total_expenses',
    'revenue_less_expenses',
  ]);
  const [filings, setFilings] = useState<FilingWithOrg[]>([]);
  const [activeTab, setActiveTab] = useState<'chart' | 'table'>('chart');

  useEffect(() => {
    initDatabase()
      .then(() => {
        setIsLoading(false);
      })
      .catch((err) => {
        setError(`Failed to initialize database: ${err.message}`);
        setIsLoading(false);
      });
  }, []);

  useEffect(() => {
    if (selectedOrgs.length > 0) {
      const eins = selectedOrgs.map((o) => o.ein);
      const data = getFilingsByEins(eins);
      setFilings(data);
    } else {
      setFilings([]);
    }
  }, [selectedOrgs]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading database...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-700 mt-2">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Form 990 Growth Analyzer
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Visualize nonprofit financial growth over time
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Database stats */}
        <DatabaseStats />

        {/* Controls */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-6">
          <OrganizationSelector
            selectedOrgs={selectedOrgs}
            onSelectionChange={setSelectedOrgs}
          />

          {selectedOrgs.length > 0 && (
            <MetricSelector
              selectedMetrics={selectedMetrics}
              onSelectionChange={setSelectedMetrics}
            />
          )}
        </div>

        {/* Visualization */}
        {selectedOrgs.length > 0 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            {/* Tabs */}
            <div className="flex border-b border-gray-200 mb-4">
              <button
                onClick={() => setActiveTab('chart')}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                  activeTab === 'chart'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Chart View
              </button>
              <button
                onClick={() => setActiveTab('table')}
                className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px ${
                  activeTab === 'table'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                Table View
              </button>
            </div>

            {/* Content */}
            {activeTab === 'chart' ? (
              <GrowthChart
                filings={filings}
                selectedMetrics={selectedMetrics}
                selectedEins={selectedOrgs.map((o) => o.ein)}
              />
            ) : (
              <DataTable filings={filings} selectedMetrics={selectedMetrics} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
