import type { Database, SqlJsStatic } from 'sql.js';

let db: Database | null = null;

// Load sql.js from local public folder
async function loadSqlJs(): Promise<SqlJsStatic> {
  const win = window as unknown as { initSqlJs?: (options?: { locateFile?: (file: string) => string }) => Promise<SqlJsStatic> };

  // Check if already loaded globally
  if (win.initSqlJs) {
    console.log('sql.js already loaded, reusing...');
    return win.initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
  }

  console.log('Loading sql.js from local files...');

  // Load script from local public folder
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = '/sql-wasm.js';
    script.onload = async () => {
      console.log('sql.js script loaded');
      const initSqlJs = win.initSqlJs;
      if (!initSqlJs) {
        reject(new Error('initSqlJs not found on window after script load'));
        return;
      }
      try {
        const SQL = await initSqlJs({
          locateFile: () => '/sql-wasm.wasm',
        });
        console.log('sql.js WASM initialized');
        resolve(SQL);
      } catch (err) {
        reject(new Error(`Failed to initialize sql.js WASM: ${err}`));
      }
    };
    script.onerror = (err) => {
      reject(new Error(`Failed to load sql.js script: ${err}`));
    };
    document.head.appendChild(script);
  });
}

export async function initDatabase(): Promise<Database> {
  if (db) return db;

  console.log('Initializing database...');

  let SQL: SqlJsStatic;
  try {
    SQL = await loadSqlJs();
    console.log('sql.js loaded successfully');
  } catch (err) {
    console.error('Failed to load sql.js:', err);
    throw new Error(`Failed to load sql.js: ${err}`);
  }

  // Try to load database from public folder
  try {
    console.log('Fetching 990.db...');
    const response = await fetch('/990.db');
    console.log('Fetch response:', response.status, response.statusText);

    if (response.ok) {
      const buffer = await response.arrayBuffer();
      console.log('Database file size:', buffer.byteLength, 'bytes');
      db = new SQL.Database(new Uint8Array(buffer));
      console.log('Database loaded successfully');
    } else {
      // Create empty database with schema if no file exists
      console.log('No database file found, creating empty database');
      db = new SQL.Database();
      createSchema(db);
      console.log('Created new empty database');
    }
  } catch (error) {
    console.error('Error loading database:', error);
    // Create empty database with schema
    db = new SQL.Database();
    createSchema(db);
    console.log('Created new empty database (fetch failed)');
  }

  return db;
}

function createSchema(database: Database): void {
  database.run(`
    CREATE TABLE IF NOT EXISTS organizations (
      ein TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      state TEXT,
      formation_year INTEGER,
      mission TEXT
    );

    CREATE TABLE IF NOT EXISTS filings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ein TEXT NOT NULL,
      tax_year INTEGER NOT NULL,
      tax_period_begin TEXT,
      tax_period_end TEXT,
      source_file TEXT,
      total_revenue INTEGER,
      contributions_grants INTEGER,
      program_service_revenue INTEGER,
      investment_income INTEGER,
      other_revenue INTEGER,
      gross_receipts INTEGER,
      total_expenses INTEGER,
      program_expenses INTEGER,
      management_expenses INTEGER,
      fundraising_expenses INTEGER,
      revenue_less_expenses INTEGER,
      total_assets_eoy INTEGER,
      total_liabilities_eoy INTEGER,
      net_assets_eoy INTEGER,
      total_assets_boy INTEGER,
      total_liabilities_boy INTEGER,
      net_assets_boy INTEGER,
      FOREIGN KEY (ein) REFERENCES organizations(ein),
      UNIQUE(ein, tax_year)
    );

    CREATE INDEX IF NOT EXISTS idx_filings_ein ON filings(ein);
    CREATE INDEX IF NOT EXISTS idx_filings_tax_year ON filings(tax_year);
  `);
}

export function getDatabase(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}
