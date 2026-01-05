import { XMLParser } from 'fast-xml-parser';
import * as fs from 'fs';

export interface ParsedFiling {
  // Organization info
  ein: string;
  name: string;
  state: string | null;
  formationYear: number | null;
  mission: string | null;

  // Filing info
  taxYear: number;
  taxPeriodBegin: string | null;
  taxPeriodEnd: string | null;
  sourceFile: string;

  // Revenue metrics
  totalRevenue: number | null;
  contributionsGrants: number | null;
  programServiceRevenue: number | null;
  investmentIncome: number | null;
  otherRevenue: number | null;
  grossReceipts: number | null;

  // Expense metrics
  totalExpenses: number | null;
  programExpenses: number | null;
  managementExpenses: number | null;
  fundraisingExpenses: number | null;

  // Net income
  revenueLessExpenses: number | null;

  // Assets (end of year)
  totalAssetsEoy: number | null;
  totalLiabilitiesEoy: number | null;
  netAssetsEoy: number | null;

  // Assets (beginning of year)
  totalAssetsBoy: number | null;
  totalLiabilitiesBoy: number | null;
  netAssetsBoy: number | null;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true, // Remove namespace prefixes
});

function getNum(value: unknown): number | null {
  if (value === undefined || value === null || value === '') return null;
  const num = Number(value);
  return isNaN(num) ? null : num;
}

function getStr(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  return String(value).trim() || null;
}

export function parseXmlFile(filePath: string): ParsedFiling | null {
  try {
    const xml = fs.readFileSync(filePath, 'utf-8');
    const result = parser.parse(xml);

    const returnData = result.Return;
    if (!returnData) {
      console.error(`No Return element found in ${filePath}`);
      return null;
    }

    const header = returnData.ReturnHeader;
    const irs990 = returnData.ReturnData?.IRS990;

    if (!header || !irs990) {
      // May be a different form type (990-EZ, 990-PF, etc.)
      return null;
    }

    const filer = header.Filer;
    if (!filer?.EIN) {
      console.error(`No EIN found in ${filePath}`);
      return null;
    }

    // Extract functional expenses if available
    const funcExpenses = irs990.TotalFunctionalExpensesGrp;

    const filing: ParsedFiling = {
      // Organization info
      ein: String(filer.EIN),
      name: getStr(filer.BusinessName?.BusinessNameLine1Txt) || 'Unknown',
      state: getStr(filer.USAddress?.StateAbbreviationCd),
      formationYear: getNum(irs990.FormationYr),
      mission: getStr(irs990.ActivityOrMissionDesc),

      // Filing info
      taxYear: Number(header.TaxYr),
      taxPeriodBegin: getStr(header.TaxPeriodBeginDt),
      taxPeriodEnd: getStr(header.TaxPeriodEndDt),
      sourceFile: filePath,

      // Revenue metrics
      totalRevenue: getNum(irs990.CYTotalRevenueAmt),
      contributionsGrants: getNum(irs990.CYContributionsGrantsAmt),
      programServiceRevenue: getNum(irs990.CYProgramServiceRevenueAmt),
      investmentIncome: getNum(irs990.CYInvestmentIncomeAmt),
      otherRevenue: getNum(irs990.CYOtherRevenueAmt),
      grossReceipts: getNum(irs990.GrossReceiptsAmt),

      // Expense metrics
      totalExpenses: getNum(irs990.CYTotalExpensesAmt),
      programExpenses: getNum(irs990.TotalProgramServiceExpensesAmt),
      managementExpenses: getNum(funcExpenses?.ManagementAndGeneralAmt),
      fundraisingExpenses: getNum(funcExpenses?.FundraisingAmt),

      // Net income
      revenueLessExpenses: getNum(irs990.CYRevenuesLessExpensesAmt),

      // Assets (end of year)
      totalAssetsEoy: getNum(irs990.TotalAssetsEOYAmt),
      totalLiabilitiesEoy: getNum(irs990.TotalLiabilitiesEOYAmt),
      netAssetsEoy: getNum(irs990.NetAssetsOrFundBalancesEOYAmt),

      // Assets (beginning of year)
      totalAssetsBoy: getNum(irs990.TotalAssetsBOYAmt),
      totalLiabilitiesBoy: getNum(irs990.TotalLiabilitiesBOYAmt),
      netAssetsBoy: getNum(irs990.NetAssetsOrFundBalancesBOYAmt),
    };

    return filing;
  } catch (error) {
    console.error(`Error parsing ${filePath}:`, error);
    return null;
  }
}
