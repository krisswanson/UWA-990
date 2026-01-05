import initSqlJs, { Database } from 'sql.js';
import { glob } from 'glob';
import * as path from 'path';
import * as fs from 'fs';
import { parseXmlFile, ParsedFiling } from './parser';

const DB_PATH = path.join(__dirname, '../../db/990.db');
const DATA_DIR = path.join(__dirname, '../../data');

function initDatabase(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS organizations (
      ein TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      state TEXT,
      formation_year INTEGER,
      mission TEXT
    )
  `);

  db.run(`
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
    )
  `);

  db.run(`CREATE INDEX IF NOT EXISTS idx_filings_ein ON filings(ein)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_filings_tax_year ON filings(tax_year)`);
}

function insertFiling(db: Database, filing: ParsedFiling): void {
  // Upsert organization
  db.run(
    `INSERT INTO organizations (ein, name, state, formation_year, mission)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(ein) DO UPDATE SET
       name = COALESCE(excluded.name, organizations.name),
       state = COALESCE(excluded.state, organizations.state),
       formation_year = COALESCE(excluded.formation_year, organizations.formation_year),
       mission = COALESCE(excluded.mission, organizations.mission)`,
    [filing.ein, filing.name, filing.state, filing.formationYear, filing.mission]
  );

  // Upsert filing
  db.run(
    `INSERT INTO filings (
       ein, tax_year, tax_period_begin, tax_period_end, source_file,
       total_revenue, contributions_grants, program_service_revenue,
       investment_income, other_revenue, gross_receipts,
       total_expenses, program_expenses, management_expenses, fundraising_expenses,
       revenue_less_expenses,
       total_assets_eoy, total_liabilities_eoy, net_assets_eoy,
       total_assets_boy, total_liabilities_boy, net_assets_boy
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(ein, tax_year) DO UPDATE SET
       tax_period_begin = excluded.tax_period_begin,
       tax_period_end = excluded.tax_period_end,
       source_file = excluded.source_file,
       total_revenue = excluded.total_revenue,
       contributions_grants = excluded.contributions_grants,
       program_service_revenue = excluded.program_service_revenue,
       investment_income = excluded.investment_income,
       other_revenue = excluded.other_revenue,
       gross_receipts = excluded.gross_receipts,
       total_expenses = excluded.total_expenses,
       program_expenses = excluded.program_expenses,
       management_expenses = excluded.management_expenses,
       fundraising_expenses = excluded.fundraising_expenses,
       revenue_less_expenses = excluded.revenue_less_expenses,
       total_assets_eoy = excluded.total_assets_eoy,
       total_liabilities_eoy = excluded.total_liabilities_eoy,
       net_assets_eoy = excluded.net_assets_eoy,
       total_assets_boy = excluded.total_assets_boy,
       total_liabilities_boy = excluded.total_liabilities_boy,
       net_assets_boy = excluded.net_assets_boy`,
    [
      filing.ein,
      filing.taxYear,
      filing.taxPeriodBegin,
      filing.taxPeriodEnd,
      filing.sourceFile,
      filing.totalRevenue,
      filing.contributionsGrants,
      filing.programServiceRevenue,
      filing.investmentIncome,
      filing.otherRevenue,
      filing.grossReceipts,
      filing.totalExpenses,
      filing.programExpenses,
      filing.managementExpenses,
      filing.fundraisingExpenses,
      filing.revenueLessExpenses,
      filing.totalAssetsEoy,
      filing.totalLiabilitiesEoy,
      filing.netAssetsEoy,
      filing.totalAssetsBoy,
      filing.totalLiabilitiesBoy,
      filing.netAssetsBoy,
    ]
  );
}

async function main(): Promise<void> {
  console.log('Form 990 Data Ingestion');
  console.log('=======================\n');

  // Ensure db directory exists
  const dbDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  // Initialize sql.js
  console.log(`Database: ${DB_PATH}`);
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  initDatabase(db);

  // Find all XML files
  const pattern = path.join(DATA_DIR, '**/*_public.xml');
  console.log(`Searching for XML files in: ${DATA_DIR}`);
  const files = await glob(pattern);
  console.log(`Found ${files.length} XML files\n`);

  if (files.length === 0) {
    console.log('No XML files found.');
    db.close();
    return;
  }

  // Process files
  let processed = 0;
  let successful = 0;
  let skipped = 0;

  const startTime = Date.now();

  // Begin transaction for better performance
  db.run('BEGIN TRANSACTION');

  for (const file of files) {
    processed++;

    const filing = parseXmlFile(file);
    if (filing) {
      insertFiling(db, filing);
      successful++;
    } else {
      skipped++;
    }

    // Progress update and commit periodically
    if (processed % 1000 === 0) {
      db.run('COMMIT');
      db.run('BEGIN TRANSACTION');
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      const rate = (processed / parseFloat(elapsed)).toFixed(0);
      console.log(
        `Progress: ${processed}/${files.length} (${successful} successful, ${skipped} skipped) - ${elapsed}s (${rate}/s)`
      );
    }
  }

  // Commit final transaction
  db.run('COMMIT');

  // Final progress
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(
    `Progress: ${processed}/${files.length} (${successful} successful, ${skipped} skipped) - ${elapsed}s`
  );

  // Summary
  const totalTime = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log('\n--- Summary ---');
  console.log(`Total files: ${files.length}`);
  console.log(`Successful: ${successful}`);
  console.log(`Skipped (non-990 or errors): ${skipped}`);
  console.log(`Time: ${totalTime}s`);

  // Get counts from database
  const orgResult = db.exec('SELECT COUNT(*) FROM organizations');
  const filingResult = db.exec('SELECT COUNT(*) FROM filings');
  const yearResult = db.exec('SELECT MIN(tax_year), MAX(tax_year) FROM filings');

  const orgCount = orgResult[0]?.values[0]?.[0] || 0;
  const filingCount = filingResult[0]?.values[0]?.[0] || 0;
  const minYear = yearResult[0]?.values[0]?.[0] || 'N/A';
  const maxYear = yearResult[0]?.values[0]?.[1] || 'N/A';

  console.log(`\nDatabase stats:`);
  console.log(`  Organizations: ${orgCount}`);
  console.log(`  Filings: ${filingCount}`);
  console.log(`  Year range: ${minYear} - ${maxYear}`);

  // Export and save database
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
  console.log('\nDone! Database saved to:', DB_PATH);

  // Copy to UI public folder
  const uiPublicPath = path.join(__dirname, '../../ui/public/990.db');
  fs.writeFileSync(uiPublicPath, buffer);
  console.log('Copied database to:', uiPublicPath);

  db.close();
}

main().catch(console.error);
