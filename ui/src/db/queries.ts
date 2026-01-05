import { getDatabase } from './index';
import type { Organization, Filing, FilingWithOrg } from '../types';

function rowToObject<T>(columns: string[], values: (string | number | null)[]): T {
  const obj: Record<string, unknown> = {};
  columns.forEach((col, i) => {
    obj[col] = values[i];
  });
  return obj as T;
}

export function getAllOrganizations(): Organization[] {
  const db = getDatabase();
  const result = db.exec('SELECT * FROM organizations ORDER BY name');

  if (result.length === 0) return [];

  const { columns, values } = result[0];
  return values.map((row) => rowToObject<Organization>(columns, row));
}

export function searchOrganizations(query: string): Organization[] {
  const db = getDatabase();
  const searchTerm = `%${query}%`;
  const stmt = db.prepare(
    'SELECT * FROM organizations WHERE name LIKE ? OR ein LIKE ? ORDER BY name LIMIT 50'
  );
  stmt.bind([searchTerm, searchTerm]);

  const results: Organization[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as unknown as Organization;
    results.push(row);
  }
  stmt.free();

  return results;
}

export function getOrganizationByEin(ein: string): Organization | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM organizations WHERE ein = ?');
  stmt.bind([ein]);

  if (stmt.step()) {
    const row = stmt.getAsObject() as unknown as Organization;
    stmt.free();
    return row;
  }

  stmt.free();
  return null;
}

export function getFilingsByEin(ein: string): Filing[] {
  const db = getDatabase();
  const stmt = db.prepare(
    'SELECT * FROM filings WHERE ein = ? ORDER BY tax_year ASC'
  );
  stmt.bind([ein]);

  const results: Filing[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as unknown as Filing;
    results.push(row);
  }
  stmt.free();

  return results;
}

export function getFilingsByEins(eins: string[]): FilingWithOrg[] {
  if (eins.length === 0) return [];

  const db = getDatabase();
  const placeholders = eins.map(() => '?').join(',');
  const stmt = db.prepare(`
    SELECT f.*, o.name as org_name
    FROM filings f
    JOIN organizations o ON f.ein = o.ein
    WHERE f.ein IN (${placeholders})
    ORDER BY f.tax_year ASC, o.name ASC
  `);
  stmt.bind(eins);

  const results: FilingWithOrg[] = [];
  while (stmt.step()) {
    const row = stmt.getAsObject() as unknown as FilingWithOrg;
    results.push(row);
  }
  stmt.free();

  return results;
}

export function getYearRange(): { minYear: number; maxYear: number } | null {
  const db = getDatabase();
  const result = db.exec(
    'SELECT MIN(tax_year) as min_year, MAX(tax_year) as max_year FROM filings'
  );

  if (result.length === 0 || !result[0].values[0][0]) return null;

  return {
    minYear: result[0].values[0][0] as number,
    maxYear: result[0].values[0][1] as number,
  };
}

export function getOrganizationCount(): number {
  const db = getDatabase();
  const result = db.exec('SELECT COUNT(*) FROM organizations');
  return result.length > 0 ? (result[0].values[0][0] as number) : 0;
}

export function getFilingCount(): number {
  const db = getDatabase();
  const result = db.exec('SELECT COUNT(*) FROM filings');
  return result.length > 0 ? (result[0].values[0][0] as number) : 0;
}
