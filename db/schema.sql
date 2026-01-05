-- Form 990 Database Schema
-- Use this schema when manually populating the SQLite database

-- Organizations table (one row per EIN)
CREATE TABLE IF NOT EXISTS organizations (
  ein TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  state TEXT,
  formation_year INTEGER,
  mission TEXT
);

-- Annual filings table (one row per EIN per tax year)
CREATE TABLE IF NOT EXISTS filings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ein TEXT NOT NULL,
  tax_year INTEGER NOT NULL,
  tax_period_begin TEXT,
  tax_period_end TEXT,
  source_file TEXT,

  -- Revenue metrics
  total_revenue INTEGER,
  contributions_grants INTEGER,
  program_service_revenue INTEGER,
  investment_income INTEGER,
  other_revenue INTEGER,
  gross_receipts INTEGER,

  -- Expense metrics
  total_expenses INTEGER,
  program_expenses INTEGER,
  management_expenses INTEGER,
  fundraising_expenses INTEGER,

  -- Net income
  revenue_less_expenses INTEGER,

  -- Assets (end of year)
  total_assets_eoy INTEGER,
  total_liabilities_eoy INTEGER,
  net_assets_eoy INTEGER,

  -- Assets (beginning of year)
  total_assets_boy INTEGER,
  total_liabilities_boy INTEGER,
  net_assets_boy INTEGER,

  FOREIGN KEY (ein) REFERENCES organizations(ein),
  UNIQUE(ein, tax_year)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_filings_ein ON filings(ein);
CREATE INDEX IF NOT EXISTS idx_filings_tax_year ON filings(tax_year);

-- XML Field Mappings (for reference):
-- organizations.ein          <- /Return/ReturnHeader/Filer/EIN
-- organizations.name         <- /Return/ReturnHeader/Filer/BusinessName/BusinessNameLine1Txt
-- organizations.state        <- /Return/ReturnHeader/Filer/USAddress/StateAbbreviationCd
-- organizations.formation_year <- /Return/ReturnData/IRS990/FormationYr
-- organizations.mission      <- /Return/ReturnData/IRS990/ActivityOrMissionDesc
--
-- filings.tax_year           <- /Return/ReturnHeader/TaxYr
-- filings.tax_period_begin   <- /Return/ReturnHeader/TaxPeriodBeginDt
-- filings.tax_period_end     <- /Return/ReturnHeader/TaxPeriodEndDt
-- filings.total_revenue      <- /Return/ReturnData/IRS990/CYTotalRevenueAmt
-- filings.contributions_grants <- /Return/ReturnData/IRS990/CYContributionsGrantsAmt
-- filings.program_service_revenue <- /Return/ReturnData/IRS990/CYProgramServiceRevenueAmt
-- filings.investment_income  <- /Return/ReturnData/IRS990/CYInvestmentIncomeAmt
-- filings.other_revenue      <- /Return/ReturnData/IRS990/CYOtherRevenueAmt
-- filings.gross_receipts     <- /Return/ReturnData/IRS990/GrossReceiptsAmt
-- filings.total_expenses     <- /Return/ReturnData/IRS990/CYTotalExpensesAmt
-- filings.program_expenses   <- /Return/ReturnData/IRS990/TotalProgramServiceExpensesAmt
-- filings.management_expenses <- TotalFunctionalExpensesGrp/ManagementAndGeneralAmt
-- filings.fundraising_expenses <- TotalFunctionalExpensesGrp/FundraisingAmt
-- filings.revenue_less_expenses <- /Return/ReturnData/IRS990/CYRevenuesLessExpensesAmt
-- filings.total_assets_eoy   <- /Return/ReturnData/IRS990/TotalAssetsEOYAmt
-- filings.total_liabilities_eoy <- /Return/ReturnData/IRS990/TotalLiabilitiesEOYAmt
-- filings.net_assets_eoy     <- /Return/ReturnData/IRS990/NetAssetsOrFundBalancesEOYAmt
-- filings.total_assets_boy   <- /Return/ReturnData/IRS990/TotalAssetsBOYAmt
-- filings.total_liabilities_boy <- /Return/ReturnData/IRS990/TotalLiabilitiesBOYAmt
-- filings.net_assets_boy     <- /Return/ReturnData/IRS990/NetAssetsOrFundBalancesBOYAmt
