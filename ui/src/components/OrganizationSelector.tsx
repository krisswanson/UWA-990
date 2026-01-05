import { useState, useEffect, useCallback } from 'react';
import type { Organization } from '../types';
import { searchOrganizations, getAllOrganizations } from '../db/queries';

interface Props {
  selectedOrgs: Organization[];
  onSelectionChange: (orgs: Organization[]) => void;
}

export function OrganizationSelector({ selectedOrgs, onSelectionChange }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Organization[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.length >= 2) {
      const results = searchOrganizations(query);
      setSearchResults(results);
      setIsOpen(true);
    } else if (query.length === 0) {
      const allOrgs = getAllOrganizations();
      setSearchResults(allOrgs.slice(0, 20));
      setIsOpen(true);
    } else {
      setSearchResults([]);
    }
  }, []);

  useEffect(() => {
    // Load initial organizations
    const orgs = getAllOrganizations();
    setSearchResults(orgs.slice(0, 20));
  }, []);

  const handleSelect = (org: Organization) => {
    if (!selectedOrgs.find((o) => o.ein === org.ein)) {
      onSelectionChange([...selectedOrgs, org]);
    }
    setSearchQuery('');
    setIsOpen(false);
  };

  const handleRemove = (ein: string) => {
    onSelectionChange(selectedOrgs.filter((o) => o.ein !== ein));
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Select Organizations to Compare
      </label>

      {/* Selected organizations */}
      {selectedOrgs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedOrgs.map((org) => (
            <span
              key={org.ein}
              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
            >
              {org.name}
              <button
                onClick={() => handleRemove(org.ein)}
                className="ml-1 text-blue-600 hover:text-blue-800"
              >
                &times;
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
          placeholder="Search by name or EIN..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />

        {/* Dropdown */}
        {isOpen && searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
            {searchResults
              .filter((org) => !selectedOrgs.find((s) => s.ein === org.ein))
              .map((org) => (
                <button
                  key={org.ein}
                  onClick={() => handleSelect(org)}
                  className="w-full px-4 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 border-b border-gray-100 last:border-0"
                >
                  <div className="font-medium">{org.name}</div>
                  <div className="text-sm text-gray-500">
                    EIN: {org.ein} {org.state && `| ${org.state}`}
                  </div>
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
