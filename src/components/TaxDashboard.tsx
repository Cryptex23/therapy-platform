'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import NavBar from '@/components/NavBar'

// ── Country / region config ───────────────────────────────────────────────────

const COUNTRIES = [
  { value: 'UK',          label: '🇬🇧 United Kingdom' },
  { value: 'US',          label: '🇺🇸 United States' },
  { value: 'Canada',      label: '🇨🇦 Canada' },
  { value: 'India',       label: '🇮🇳 India' },
  { value: 'Germany',     label: '🇩🇪 Germany' },
  { value: 'France',      label: '🇫🇷 France' },
  { value: 'Spain',       label: '🇪🇸 Spain' },
  { value: 'Portugal',    label: '🇵🇹 Portugal' },
  { value: 'Greece',      label: '🇬🇷 Greece' },
  { value: 'Switzerland', label: '🇨🇭 Switzerland' },
  { value: 'UAE',         label: '🇦🇪 UAE' },
]

const US_STATES: Record<string, { name: string; rate: number; note: string }> = {
  AL: { name: 'Alabama', rate: 0.05, note: 'Flat 5%' },
  AK: { name: 'Alaska', rate: 0, note: 'No state income tax' },
  AZ: { name: 'Arizona', rate: 0.025, note: 'Flat 2.5%' },
  AR: { name: 'Arkansas', rate: 0.044, note: 'Up to 4.4%' },
  CA: { name: 'California', rate: 0.133, note: 'Up to 13.3% — highest in US' },
  CO: { name: 'Colorado', rate: 0.044, note: 'Flat 4.4%' },
  CT: { name: 'Connecticut', rate: 0.0699, note: 'Up to 6.99%' },
  DE: { name: 'Delaware', rate: 0.066, note: 'Up to 6.6%' },
  FL: { name: 'Florida', rate: 0, note: 'No state income tax' },
  GA: { name: 'Georgia', rate: 0.055, note: 'Flat 5.49% (transitioning)' },
  HI: { name: 'Hawaii', rate: 0.11, note: 'Up to 11%' },
  ID: { name: 'Idaho', rate: 0.058, note: 'Flat 5.8%' },
  IL: { name: 'Illinois', rate: 0.0495, note: 'Flat 4.95%' },
  IN: { name: 'Indiana', rate: 0.0305, note: 'Flat 3.05%' },
  IA: { name: 'Iowa', rate: 0.06, note: 'Up to 6%' },
  KS: { name: 'Kansas', rate: 0.057, note: 'Up to 5.7%' },
  KY: { name: 'Kentucky', rate: 0.045, note: 'Flat 4.5%' },
  LA: { name: 'Louisiana', rate: 0.03, note: 'Up to 3%' },
  ME: { name: 'Maine', rate: 0.0715, note: 'Up to 7.15%' },
  MD: { name: 'Maryland', rate: 0.0575, note: 'Up to 5.75% + local' },
  MA: { name: 'Massachusetts', rate: 0.09, note: 'Up to 9% (millionaires surtax)' },
  MI: { name: 'Michigan', rate: 0.0425, note: 'Flat 4.25%' },
  MN: { name: 'Minnesota', rate: 0.0985, note: 'Up to 9.85%' },
  MS: { name: 'Mississippi', rate: 0.05, note: 'Flat 5%' },
  MO: { name: 'Missouri', rate: 0.048, note: 'Up to 4.8%' },
  MT: { name: 'Montana', rate: 0.0675, note: 'Up to 6.75%' },
  NE: { name: 'Nebraska', rate: 0.0664, note: 'Up to 6.64%' },
  NV: { name: 'Nevada', rate: 0, note: 'No state income tax' },
  NH: { name: 'New Hampshire', rate: 0, note: 'No income tax (interest/dividends only)' },
  NJ: { name: 'New Jersey', rate: 0.1075, note: 'Up to 10.75%' },
  NM: { name: 'New Mexico', rate: 0.059, note: 'Up to 5.9%' },
  NY: { name: 'New York', rate: 0.109, note: 'Up to 10.9% + NYC local' },
  NC: { name: 'North Carolina', rate: 0.0425, note: 'Flat 4.25%' },
  ND: { name: 'North Dakota', rate: 0.025, note: 'Up to 2.5%' },
  OH: { name: 'Ohio', rate: 0.035, note: 'Up to 3.5%' },
  OK: { name: 'Oklahoma', rate: 0.0475, note: 'Up to 4.75%' },
  OR: { name: 'Oregon', rate: 0.099, note: 'Up to 9.9%' },
  PA: { name: 'Pennsylvania', rate: 0.0307, note: 'Flat 3.07%' },
  RI: { name: 'Rhode Island', rate: 0.0599, note: 'Up to 5.99%' },
  SC: { name: 'South Carolina', rate: 0.064, note: 'Up to 6.4%' },
  SD: { name: 'South Dakota', rate: 0, note: 'No state income tax' },
  TN: { name: 'Tennessee', rate: 0, note: 'No state income tax' },
  TX: { name: 'Texas', rate: 0, note: 'No state income tax' },
  UT: { name: 'Utah', rate: 0.0465, note: 'Flat 4.65%' },
  VT: { name: 'Vermont', rate: 0.0875, note: 'Up to 8.75%' },
  VA: { name: 'Virginia', rate: 0.0575, note: 'Up to 5.75%' },
  WA: { name: 'Washington', rate: 0, note: 'No state income tax' },
  WV: { name: 'West Virginia', rate: 0.065, note: 'Up to 6.5%' },
  WI: { name: 'Wisconsin', rate: 0.0765, note: 'Up to 7.65%' },
  WY: { name: 'Wyoming', rate: 0, note: 'No state income tax' },
}

const CANADA_PROVINCES: Record<string, { name: string; rate: number; note: string }> = {
  AB: { name: 'Alberta', rate: 0.10, note: 'Up to 10%' },
  BC: { name: 'British Columbia', rate: 0.205, note: 'Up to 20.5%' },
  MB: { name: 'Manitoba', rate: 0.174, note: 'Up to 17.4%' },
  NB: { name: 'New Brunswick', rate: 0.19, note: 'Up to 19%' },
  NL: { name: 'Newfoundland', rate: 0.215, note: 'Up to 21.5%' },
  NS: { name: 'Nova Scotia', rate: 0.21, note: 'Up to 21%' },
  ON: { name: 'Ontario', rate: 0.1316, note: 'Up to 13.16%' },
  PE: { name: 'PEI', rate: 0.18, note: 'Up to 18%' },
  QC: { name: 'Quebec', rate: 0.2575, note: 'Up to 25.75%' },
  SK: { name: 'Saskatchewan', rate: 0.145, note: 'Up to 14.5%' },
}

// ── Tax calculation functions ──────────────────────────────────────────────────

type TaxField = { label: string; value: string; note?: string; highlight?: boolean }
type TaxResult = {
  country: string; flag: string
  fields: TaxField[]
  formRefs: string[]
  disclaimer: string
}

function calcUK(selfEmployedIncome: number, employedPreTax: number, employedPostTax: number, taxAlreadyPaid: number, expenses: number, taxYear: string): TaxResult {
  const [startYear] = taxYear.split('-').map(Number)
  const selfEmployedProfit = Math.max(0, selfEmployedIncome - expenses)
  const totalGrossIncome = selfEmployedProfit + employedPreTax + employedPostTax
  const personalAllowance = totalGrossIncome > 100000
    ? Math.max(0, 12570 - Math.max(0, totalGrossIncome - 100000) / 2)
    : 12570

  const taxableIncome = Math.max(0, totalGrossIncome - personalAllowance)
  let incomeTax = 0
  if (taxableIncome > 0) incomeTax += Math.min(taxableIncome, 37700) * 0.20
  if (taxableIncome > 37700) incomeTax += Math.min(taxableIncome - 37700, 125140 - 37700) * 0.40
  if (taxableIncome > 125140) incomeTax += (taxableIncome - 125140) * 0.45

  const class2NI = selfEmployedProfit > 12570 ? 179.40 : 0
  const class4NI = selfEmployedProfit > 12570
    ? Math.min(Math.max(0, selfEmployedProfit - 12570), 50270 - 12570) * 0.09 +
      Math.max(0, selfEmployedProfit - 50270) * 0.02
    : 0

  const totalTaxOwed = incomeTax + class2NI + class4NI
  const netTaxDue = Math.max(0, totalTaxOwed - taxAlreadyPaid)

  return {
    country: 'United Kingdom',
    flag: '🇬🇧',
    fields: [
      { label: 'Tax year', value: `${startYear}/${startYear + 1} (6 Apr ${startYear} – 5 Apr ${startYear + 1})` },
      { label: 'Self-employment profit (after expenses)', value: `£${selfEmployedProfit.toLocaleString()}`, note: 'SA103 Box 6' },
      employedPreTax > 0 && { label: 'Employed income (pre-tax)', value: `£${employedPreTax.toLocaleString()}`, note: 'From P60 — SA102' },
      employedPostTax > 0 && { label: 'Other income (post-tax)', value: `£${employedPostTax.toLocaleString()}` },
      { label: 'Personal allowance', value: `£${personalAllowance.toLocaleString()}`, note: personalAllowance < 12570 ? 'Reduced — income over £100,000' : 'Standard 2024/25' },
      { label: 'Taxable income', value: `£${taxableIncome.toLocaleString()}` },
      { label: 'Income tax', value: `£${incomeTax.toFixed(2)}` },
      { label: 'Class 2 NI', value: `£${class2NI.toFixed(2)}`, note: 'Flat rate on self-employment' },
      { label: 'Class 4 NI', value: `£${class4NI.toFixed(2)}`, note: '9% / 2% on self-employed profits' },
      taxAlreadyPaid > 0 && { label: 'Tax already paid (PAYE)', value: `-£${taxAlreadyPaid.toFixed(2)}` },
      { label: 'Estimated net tax due', value: `£${netTaxDue.toFixed(2)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['SA100 (main return)', 'SA103 (self-employment)', 'SA102 (employment, if applicable)', 'Deadline: 31 January online, 31 October paper'],
    disclaimer: 'Estimates only. Your personal allowance and rates may differ. File Self Assessment by 31 Jan. Pay tax on account in Jan and Jul. Consult a qualified accountant or tax adviser.',
  }
}

function calcUS(selfEmployedIncome: number, employedPreTax: number, taxAlreadyPaid: number, expenses: number, state: string): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const seTax = netProfit * 0.9235 * 0.153
  const seDeduction = seTax / 2
  const standardDeduction = 14600
  const totalIncome = netProfit + employedPreTax - seDeduction
  const taxableIncome = Math.max(0, totalIncome - standardDeduction)

  let federalTax = 0
  if (taxableIncome > 0) federalTax += Math.min(taxableIncome, 11600) * 0.10
  if (taxableIncome > 11600) federalTax += Math.min(taxableIncome - 11600, 47150 - 11600) * 0.12
  if (taxableIncome > 47150) federalTax += Math.min(taxableIncome - 47150, 100525 - 47150) * 0.22
  if (taxableIncome > 100525) federalTax += Math.min(taxableIncome - 100525, 191950 - 100525) * 0.24
  if (taxableIncome > 191950) federalTax += (taxableIncome - 191950) * 0.32

  const stateInfo = state ? US_STATES[state] : null
  const stateTax = stateInfo ? taxableIncome * stateInfo.rate : 0
  const totalTax = federalTax + seTax + stateTax
  const netDue = Math.max(0, totalTax - taxAlreadyPaid)

  return {
    country: `United States${stateInfo ? ` — ${stateInfo.name}` : ''}`,
    flag: '🇺🇸',
    fields: [
      { label: 'Net self-employment profit', value: `$${netProfit.toLocaleString()}`, note: 'Schedule C Line 31' },
      employedPreTax > 0 && { label: 'W-2 wages', value: `$${employedPreTax.toLocaleString()}`, note: 'From W-2 form' },
      { label: 'Self-employment tax', value: `$${seTax.toFixed(2)}`, note: 'Schedule SE — 15.3% on 92.35% of net profit' },
      { label: 'SE tax deduction (half)', value: `-$${seDeduction.toFixed(2)}` },
      { label: 'Standard deduction', value: `-$${standardDeduction.toLocaleString()}`, note: '2024 single filer' },
      { label: 'Federal taxable income', value: `$${taxableIncome.toLocaleString()}` },
      { label: 'Federal income tax', value: `$${federalTax.toFixed(2)}` },
      stateInfo && { label: `${stateInfo.name} state tax`, value: `$${stateTax.toFixed(2)}`, note: stateInfo.note },
      taxAlreadyPaid > 0 && { label: 'Tax already withheld', value: `-$${taxAlreadyPaid.toFixed(2)}` },
      { label: 'Estimated total tax due', value: `$${netDue.toFixed(2)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['Form 1040', 'Schedule C (self-employment income)', 'Schedule SE (self-employment tax)', 'Form 1040-ES (quarterly estimated payments)', 'Deadline: April 15 federal; state varies'],
    disclaimer: 'Federal estimates only — state and local taxes vary. Pay quarterly estimated taxes (Apr 15, Jun 15, Sep 15, Jan 15) to avoid penalties. This does not constitute tax advice — consult a CPA.',
  }
}

function calcCanada(selfEmployedIncome: number, employedPreTax: number, taxAlreadyPaid: number, expenses: number, province: string): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const totalIncome = netProfit + employedPreTax
  const basicPersonal = 15705

  let federalTax = 0
  const taxable = Math.max(0, totalIncome - basicPersonal)
  if (taxable > 0) federalTax += Math.min(taxable, 55867) * 0.15
  if (taxable > 55867) federalTax += Math.min(taxable - 55867, 111733 - 55867) * 0.205
  if (taxable > 111733) federalTax += Math.min(taxable - 111733, 154906 - 111733) * 0.26
  if (taxable > 154906) federalTax += Math.min(taxable - 154906, 220000 - 154906) * 0.29
  if (taxable > 220000) federalTax += (taxable - 220000) * 0.33

  const cppContributions = Math.min(Math.max(0, netProfit - 3500), 68500 - 3500) * 0.114
  const provInfo = province ? CANADA_PROVINCES[province] : null
  const provTax = provInfo ? taxable * provInfo.rate : 0
  const totalTax = federalTax + cppContributions + provTax
  const netDue = Math.max(0, totalTax - taxAlreadyPaid)

  return {
    country: `Canada${provInfo ? ` — ${provInfo.name}` : ''}`,
    flag: '🇨🇦',
    fields: [
      { label: 'Net business income', value: `CA$${netProfit.toLocaleString()}`, note: 'T2125 — Statement of Business Activities' },
      employedPreTax > 0 && { label: 'Employment income (T4)', value: `CA$${employedPreTax.toLocaleString()}` },
      { label: 'Basic personal amount', value: `-CA$${basicPersonal.toLocaleString()}` },
      { label: 'Federal taxable income', value: `CA$${taxable.toLocaleString()}` },
      { label: 'Federal income tax', value: `CA$${federalTax.toFixed(2)}` },
      { label: 'CPP contributions (self-employed)', value: `CA$${cppContributions.toFixed(2)}`, note: '11.4% on net business income' },
      provInfo && { label: `${provInfo.name} provincial tax`, value: `CA$${provTax.toFixed(2)}`, note: provInfo.note },
      taxAlreadyPaid > 0 && { label: 'Tax deducted at source', value: `-CA$${taxAlreadyPaid.toFixed(2)}` },
      { label: 'Estimated net tax due', value: `CA$${netDue.toFixed(2)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['T1 General', 'T2125 (business income)', 'T4 (employment, if applicable)', 'Deadline: June 15 for self-employed (but interest accrues from April 30)'],
    disclaimer: 'Federal + provincial estimates only. Instalment payments required if balance owing > CA$3,000. Consult a CPA or tax professional.',
  }
}

function calcIndia(selfEmployedIncome: number, employedPreTax: number, taxAlreadyPaid: number, expenses: number): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const totalIncome = netProfit + employedPreTax

  let tax = 0
  if (totalIncome > 300000) tax += Math.min(totalIncome - 300000, 400000) * 0.05
  if (totalIncome > 700000) tax += Math.min(totalIncome - 700000, 300000) * 0.10
  if (totalIncome > 1000000) tax += Math.min(totalIncome - 1000000, 200000) * 0.15
  if (totalIncome > 1200000) tax += Math.min(totalIncome - 1200000, 300000) * 0.20
  if (totalIncome > 1500000) tax += (totalIncome - 1500000) * 0.30

  const cess = tax * 0.04
  const totalTax = tax + cess
  const netDue = Math.max(0, totalTax - taxAlreadyPaid)

  return {
    country: 'India',
    flag: '🇮🇳',
    fields: [
      { label: 'Professional income (net)', value: `₹${netProfit.toLocaleString()}`, note: 'ITR-3 or ITR-4 (44ADA presumptive)' },
      employedPreTax > 0 && { label: 'Salary income', value: `₹${employedPreTax.toLocaleString()}`, note: 'From Form 16' },
      { label: 'Total income', value: `₹${totalIncome.toLocaleString()}` },
      { label: 'Income tax (new regime)', value: `₹${tax.toFixed(0)}` },
      { label: 'Health & education cess (4%)', value: `₹${cess.toFixed(0)}` },
      taxAlreadyPaid > 0 && { label: 'TDS already deducted', value: `-₹${taxAlreadyPaid.toFixed(0)}` },
      { label: 'Estimated tax payable', value: `₹${netDue.toFixed(0)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['ITR-3 or ITR-4', 'Form 26AS (tax credit statement)', 'Advance tax instalments: Jun 15, Sep 15, Dec 15, Mar 15', 'Deadline: 31 July (without audit)'],
    disclaimer: 'New tax regime slabs 2024-25. Consider 44ADA presumptive taxation (50% deemed expenses) if gross receipts under ₹75 lakh. Consult a CA.',
  }
}

function calcGermany(selfEmployedIncome: number, employedPreTax: number, taxAlreadyPaid: number, expenses: number): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const totalIncome = netProfit + employedPreTax
  const basicAllowance = 11604

  let incomeTax = 0
  const z = totalIncome
  if (z > basicAllowance && z <= 17005) incomeTax = (979.18 * ((z - 11604) / 10000) + 1400) * ((z - 11604) / 10000)
  else if (z > 17005 && z <= 66760) incomeTax = (192.59 * ((z - 17005) / 10000) + 2397) * ((z - 17005) / 10000) + 966.53
  else if (z > 66760 && z <= 277825) incomeTax = 0.42 * z - 10602.13
  else if (z > 277825) incomeTax = 0.45 * z - 18936.88

  const solidaritySurcharge = incomeTax > 18130 ? incomeTax * 0.055 : 0
  const healthInsurance = Math.min(netProfit, 62100) * 0.159
  const totalTax = incomeTax + solidaritySurcharge + healthInsurance
  const netDue = Math.max(0, totalTax - taxAlreadyPaid)

  return {
    country: 'Germany',
    flag: '🇩🇪',
    fields: [
      { label: 'Net business profit (Gewinn)', value: `€${netProfit.toLocaleString()}` },
      employedPreTax > 0 && { label: 'Employment income', value: `€${employedPreTax.toLocaleString()}` },
      { label: 'Basic tax allowance', value: `€${basicAllowance.toLocaleString()}` },
      { label: 'Income tax (Einkommensteuer)', value: `€${incomeTax.toFixed(2)}` },
      { label: 'Solidarity surcharge (Soli)', value: `€${solidaritySurcharge.toFixed(2)}`, note: 'Only above €18,130 tax' },
      { label: 'Health insurance (est.)', value: `€${healthInsurance.toFixed(2)}`, note: '15.9% self-employed rate up to contribution ceiling' },
      taxAlreadyPaid > 0 && { label: 'Prepayments (Vorauszahlungen)', value: `-€${taxAlreadyPaid.toFixed(2)}` },
      { label: 'Estimated tax due', value: `€${netDue.toFixed(2)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['Einkommensteuererklärung (annual return)', 'Anlage S (self-employment)', 'Anlage N (employment)', 'Quarterly Vorauszahlungen: Mar 10, Jun 10, Sep 10, Dec 10'],
    disclaimer: 'Estimates only. German tax law is complex — Gewerbesteuer (trade tax) may also apply. Church tax not included. Consult a Steuerberater.',
  }
}

function calcFrance(selfEmployedIncome: number, employedPreTax: number, taxAlreadyPaid: number, expenses: number): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const totalIncome = netProfit + employedPreTax

  let incomeTax = 0
  if (totalIncome > 11294) incomeTax += Math.min(totalIncome - 11294, 28797 - 11294) * 0.11
  if (totalIncome > 28797) incomeTax += Math.min(totalIncome - 28797, 82341 - 28797) * 0.30
  if (totalIncome > 82341) incomeTax += Math.min(totalIncome - 82341, 177106 - 82341) * 0.41
  if (totalIncome > 177106) incomeTax += (totalIncome - 177106) * 0.45

  const socialContributions = netProfit * 0.246
  const totalTax = incomeTax + socialContributions
  const netDue = Math.max(0, totalTax - taxAlreadyPaid)

  return {
    country: 'France',
    flag: '🇫🇷',
    fields: [
      { label: 'Net professional income', value: `€${netProfit.toLocaleString()}` },
      employedPreTax > 0 && { label: 'Salary income', value: `€${employedPreTax.toLocaleString()}` },
      { label: 'Income tax (impôt sur le revenu)', value: `€${incomeTax.toFixed(2)}` },
      { label: 'Social contributions (cotisations)', value: `€${socialContributions.toFixed(2)}`, note: '~24.6% for liberal professions' },
      taxAlreadyPaid > 0 && { label: 'Prélèvements à la source', value: `-€${taxAlreadyPaid.toFixed(2)}` },
      { label: 'Estimated tax due', value: `€${netDue.toFixed(2)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['Déclaration de revenus (2042)', '2035 (BNC — professions libérales)', 'Monthly/quarterly URSSAF payments', 'Deadline: May/June each year'],
    disclaimer: 'Estimates for single filer (1 part). Quotient familial for households with dependants will reduce liability. Consult a comptable.',
  }
}

function calcSpain(selfEmployedIncome: number, employedPreTax: number, taxAlreadyPaid: number, expenses: number): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const totalIncome = netProfit + employedPreTax

  let incomeTax = 0
  if (totalIncome > 0) incomeTax += Math.min(totalIncome, 12450) * 0.19
  if (totalIncome > 12450) incomeTax += Math.min(totalIncome - 12450, 20200 - 12450) * 0.24
  if (totalIncome > 20200) incomeTax += Math.min(totalIncome - 20200, 35200 - 20200) * 0.30
  if (totalIncome > 35200) incomeTax += Math.min(totalIncome - 35200, 60000 - 35200) * 0.37
  if (totalIncome > 60000) incomeTax += Math.min(totalIncome - 60000, 300000 - 60000) * 0.45
  if (totalIncome > 300000) incomeTax += (totalIncome - 300000) * 0.47

  const autonomoQuota = Math.min(netProfit, 50000) * 0.153 + Math.max(0, netProfit - 50000) * 0.062
  const totalTax = incomeTax + autonomoQuota
  const netDue = Math.max(0, totalTax - taxAlreadyPaid)

  return {
    country: 'Spain',
    flag: '🇪🇸',
    fields: [
      { label: 'Net professional income', value: `€${netProfit.toLocaleString()}` },
      employedPreTax > 0 && { label: 'Employment income', value: `€${employedPreTax.toLocaleString()}` },
      { label: 'IRPF income tax', value: `€${incomeTax.toFixed(2)}` },
      { label: 'Autónomo social security', value: `€${autonomoQuota.toFixed(2)}`, note: 'New real-income based quota 2024' },
      taxAlreadyPaid > 0 && { label: 'Retenciones (withheld)', value: `-€${taxAlreadyPaid.toFixed(2)}` },
      { label: 'Estimated tax due', value: `€${netDue.toFixed(2)}`, highlight: true },
    ].filter(Boolean) as TaxField[],
    formRefs: ['Modelo 100 (annual IRPF)', 'Modelo 130 (quarterly payments)', 'Modelo 303 (IVA, if applicable)', 'Deadline: June 30 each year'],
    disclaimer: 'National rates only — autonomous communities add their own rates. IVA (VAT) may apply to therapy services depending on category. Consult a gestor.',
  }
}

function calcGenericEU(selfEmployedIncome: number, expenses: number, country: string, flag: string, rate: number, disclaimer: string): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const estimatedTax = netProfit * rate

  return {
    country, flag,
    fields: [
      { label: 'Net professional income', value: `€${netProfit.toLocaleString()}` },
      { label: `Estimated tax (~${Math.round(rate * 100)}% indicative)`, value: `€${estimatedTax.toFixed(2)}`, highlight: true },
    ],
    formRefs: ['Contact local tax authority for specific forms'],
    disclaimer,
  }
}

function calcSwitzerland(selfEmployedIncome: number, expenses: number): TaxResult {
  const netProfit = Math.max(0, selfEmployedIncome - expenses)
  const federalTax = netProfit * 0.115
  const ahvContributions = netProfit * 0.1025
  const estimatedCantonal = netProfit * 0.12

  return {
    country: 'Switzerland', flag: '🇨🇭',
    fields: [
      { label: 'Net business income', value: `CHF ${netProfit.toLocaleString()}` },
      { label: 'Federal income tax (est.)', value: `CHF ${federalTax.toFixed(2)}`, note: '~11.5% federal maximum' },
      { label: 'AHV/IV/EO contributions', value: `CHF ${ahvContributions.toFixed(2)}`, note: '10.25% for self-employed' },
      { label: 'Cantonal/communal tax (est.)', value: `CHF ${estimatedCantonal.toFixed(2)}`, note: 'Varies widely — Zug ~12%, Geneva ~30%' },
      { label: 'Estimated total', value: `CHF ${(federalTax + ahvContributions + estimatedCantonal).toFixed(2)}`, highlight: true },
    ],
    formRefs: ['Steuererklärung / Déclaration fiscale (cantonal form)', 'AHV registration required for self-employed', 'Deadline: varies by canton (typically March/April)'],
    disclaimer: 'Switzerland has 26 cantons each with different rates. This is a rough estimate. Cantonal tax can vary enormously. Consult a Treuhänder or fiduciaire.',
  }
}

function calcUAE(): TaxResult {
  return {
    country: 'UAE', flag: '🇦🇪',
    fields: [
      { label: 'Personal income tax', value: 'None', note: 'UAE has no personal income tax' },
      { label: 'Corporate tax (if operating as company)', value: '9%', note: 'On profits over AED 375,000 from June 2023' },
      { label: 'VAT', value: '5%', note: 'On taxable supplies; medical services often exempt' },
    ],
    formRefs: ['VAT registration required if turnover > AED 375,000', 'Corporate tax return if operating as company'],
    disclaimer: 'No personal income tax in UAE. However if operating as a business entity, corporate tax and VAT may apply. Consult a UAE tax adviser.',
  }
}

function getTaxResult(
  country: string, region: string,
  selfEmployedIncome: number, employedPreTax: number, employedPostTax: number,
  taxAlreadyPaid: number, expenses: number, taxYear: string
): TaxResult | null {
  switch (country) {
    case 'UK': return calcUK(selfEmployedIncome, employedPreTax, employedPostTax, taxAlreadyPaid, expenses, taxYear)
    case 'US': return calcUS(selfEmployedIncome, employedPreTax, taxAlreadyPaid, expenses, region)
    case 'Canada': return calcCanada(selfEmployedIncome, employedPreTax, taxAlreadyPaid, expenses, region)
    case 'India': return calcIndia(selfEmployedIncome, employedPreTax, taxAlreadyPaid, expenses)
    case 'Germany': return calcGermany(selfEmployedIncome, employedPreTax, taxAlreadyPaid, expenses)
    case 'France': return calcFrance(selfEmployedIncome, employedPreTax, taxAlreadyPaid, expenses)
    case 'Spain': return calcSpain(selfEmployedIncome, employedPreTax, taxAlreadyPaid, expenses)
    case 'Portugal': return calcGenericEU(selfEmployedIncome, expenses, 'Portugal', '🇵🇹', 0.28, 'Portugal has progressive rates up to 48%. IRS (Imposto sobre o Rendimento das Pessoas Singulares) applies. Consult a contabilista.')
    case 'Greece': return calcGenericEU(selfEmployedIncome, expenses, 'Greece', '🇬🇷', 0.29, 'Greece has progressive rates up to 44% plus social contributions (~27%). Consult a tax adviser.')
    case 'Switzerland': return calcSwitzerland(selfEmployedIncome, expenses)
    case 'UAE': return calcUAE()
    default: return null
  }
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function TaxDashboard({
  profile, therapist, expenses, externalIncome, categories,
  platformIncome, currentTaxYear, completedSessions,
}: {
  profile: any; therapist: any; expenses: any[]; externalIncome: any[]
  categories: any[]; platformIncome: number; currentTaxYear: string; completedSessions: any[]
}) {
  const [activeTab, setActiveTab] = useState<'overview' | 'expenses' | 'income' | 'tax'>('overview')
  const [selectedTaxYear, setSelectedTaxYear] = useState(currentTaxYear)
  const [country, setCountry] = useState(profile.tax_country || 'UK')
  const [region, setRegion] = useState(profile.tax_region || '')
  const [expenseList, setExpenseList] = useState(expenses)
  const [incomeList, setIncomeList] = useState(externalIncome)

  // Expense form
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [expForm, setExpForm] = useState({ category_id: categories[0]?.id || '', description: '', amount: '', date: new Date().toLocaleDateString('en-CA'), tax_year: currentTaxYear, notes: '' })
  const [savingExp, setSavingExp] = useState(false)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)

  // Income form
  const [showIncomeForm, setShowIncomeForm] = useState(false)
  const [incForm, setIncForm] = useState({ description: '', amount: '', date: new Date().toLocaleDateString('en-CA'), source: '', tax_year: currentTaxYear, income_type: 'self_employed', tax_already_paid: '', employer_name: '' })
  const [savingInc, setSavingInc] = useState(false)

  const yearExpenses = expenseList.filter(e => e.tax_year === selectedTaxYear)
  const yearExtIncome = incomeList.filter(i => i.tax_year === selectedTaxYear)
  const totalExpenses = yearExpenses.reduce((sum, e) => sum + (e.amount || 0), 0)

  // Income breakdown
  const selfEmployedExternal = yearExtIncome.filter(i => i.income_type === 'self_employed').reduce((sum, i) => sum + i.amount, 0)
  const employedPreTax = yearExtIncome.filter(i => i.income_type === 'employed_pretax').reduce((sum, i) => sum + i.amount, 0)
  const employedPostTax = yearExtIncome.filter(i => i.income_type === 'employed_posttax').reduce((sum, i) => sum + i.amount, 0)
  const taxAlreadyPaid = yearExtIncome.reduce((sum, i) => sum + (i.tax_already_paid || 0), 0)

  const yearPlatformIncome = (completedSessions || []).filter(s => {
    const d = new Date(s.scheduled_at)
    const [startYear] = selectedTaxYear.split('-').map(Number)
    if (country === 'UK') {
      return (d.getFullYear() === startYear && d.getMonth() >= 3) ||
             (d.getFullYear() === startYear + 1 && d.getMonth() < 3)
    }
    return d.getFullYear() === startYear
  }).reduce((sum: number) => sum + (therapist?.hourly_rate || 0), 0)

  const totalSelfEmployedIncome = yearPlatformIncome + selfEmployedExternal
  const totalIncome = totalSelfEmployedIncome + employedPreTax + employedPostTax
  const netProfit = totalSelfEmployedIncome - totalExpenses

  const taxResult = getTaxResult(country, region, totalSelfEmployedIncome, employedPreTax, employedPostTax, taxAlreadyPaid, totalExpenses, selectedTaxYear)

  const currentYear = new Date().getFullYear()
  const taxYears = Array.from({ length: 5 }, (_, i) => `${currentYear - i}-${currentYear - i + 1}`)

  const byCategory = yearExpenses.reduce((acc: any, e) => {
    const cat = e.category?.name || 'Other'
    if (!acc[cat]) acc[cat] = 0
    acc[cat] += e.amount
    return acc
  }, {})

  const saveExpense = async () => {
    if (!expForm.description || !expForm.amount) return
    setSavingExp(true)
    const supabase = createClient()
    let receiptUrl = null
    if (receiptFile) {
      const path = `${profile.id}/${Date.now()}-${receiptFile.name}`
      await supabase.storage.from('receipts').upload(path, receiptFile)
      receiptUrl = path
    }
    const { data } = await supabase.from('expenses').insert({
      therapist_id: profile.id, category_id: expForm.category_id,
      description: expForm.description, amount: parseFloat(expForm.amount),
      date: expForm.date, tax_year: expForm.tax_year, notes: expForm.notes || null,
      receipt_url: receiptUrl,
    }).select('*, category:expense_categories(name)').single()
    if (data) setExpenseList(l => [data, ...l])
    setExpForm({ category_id: categories[0]?.id || '', description: '', amount: '', date: new Date().toLocaleDateString('en-CA'), tax_year: currentTaxYear, notes: '' })
    setReceiptFile(null); setShowExpenseForm(false); setSavingExp(false)
  }

  const saveIncome = async () => {
    if (!incForm.description || !incForm.amount) return
    setSavingInc(true)
    const supabase = createClient()
    const { data } = await supabase.from('external_income').insert({
      therapist_id: profile.id, description: incForm.description,
      amount: parseFloat(incForm.amount), date: incForm.date,
      source: incForm.source || null, tax_year: incForm.tax_year,
      income_type: incForm.income_type,
      tax_already_paid: incForm.tax_already_paid ? parseFloat(incForm.tax_already_paid) : 0,
      employer_name: incForm.employer_name || null,
    }).select().single()
    if (data) setIncomeList(l => [data, ...l])
    setIncForm({ description: '', amount: '', date: new Date().toLocaleDateString('en-CA'), source: '', tax_year: currentTaxYear, income_type: 'self_employed', tax_already_paid: '', employer_name: '' })
    setShowIncomeForm(false); setSavingInc(false)
  }

  const deleteExpense = async (id: string) => { const supabase = createClient(); await supabase.from('expenses').delete().eq('id', id); setExpenseList(l => l.filter(e => e.id !== id)) }
  const deleteIncome = async (id: string) => { const supabase = createClient(); await supabase.from('external_income').delete().eq('id', id); setIncomeList(l => l.filter(i => i.id !== id)) }

  const saveCountryPrefs = async () => {
    const supabase = createClient()
    await supabase.from('profiles').update({ tax_country: country, tax_region: region }).eq('id', profile.id)
  }

  const INCOME_TYPE_LABELS: Record<string, string> = {
    self_employed: 'Self-employed / freelance',
    employed_pretax: 'Employed salary (pre-tax, not yet taxed)',
    employed_posttax: 'Employed salary (post-tax, already taxed)',
    investment: 'Investment / dividend income',
    rental: 'Rental income',
    other: 'Other income',
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <NavBar role="therapist" fullName={profile.full_name || profile.email} avatarUrl={profile.avatar_url} />
      <div className="max-w-4xl mx-auto px-8 py-10">

        {/* Header + year/country selectors */}
        <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">Tax & expenses</h2>
            <p className="text-gray-500 text-sm">Track income and expenses for your tax return</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <select value={selectedTaxYear} onChange={e => setSelectedTaxYear(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              {taxYears.map(y => <option key={y} value={y}>Tax year {y}</option>)}
            </select>
            <select value={country} onChange={e => { setCountry(e.target.value); setRegion(''); saveCountryPrefs() }}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              {COUNTRIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
            {country === 'US' && (
              <select value={region} onChange={e => { setRegion(e.target.value); saveCountryPrefs() }}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                <option value="">Select state</option>
                {Object.entries(US_STATES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
            )}
            {country === 'Canada' && (
              <select value={region} onChange={e => { setRegion(e.target.value); saveCountryPrefs() }}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                <option value="">Select province</option>
                {Object.entries(CANADA_PROVINCES).map(([k, v]) => <option key={k} value={k}>{v.name}</option>)}
              </select>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200 mb-6">
          {[
            { key: 'overview', label: 'Overview' },
            { key: 'expenses', label: `Expenses (${yearExpenses.length})` },
            { key: 'income', label: `Income (${yearExtIncome.length})` },
            { key: 'tax', label: 'Tax estimate' },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 py-2.5 text-sm font-medium transition ${activeTab === tab.key ? 'bg-teal-600 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Platform income', value: `£${yearPlatformIncome.toLocaleString()}`, color: 'text-teal-600', note: `${completedSessions.length} sessions` },
                { label: 'Other income', value: `£${(selfEmployedExternal + employedPreTax + employedPostTax).toLocaleString()}`, color: 'text-teal-600', note: `${yearExtIncome.length} entries` },
                { label: 'Total expenses', value: `£${totalExpenses.toLocaleString()}`, color: 'text-red-500', note: `${yearExpenses.length} items` },
                { label: 'Net profit', value: `£${netProfit.toLocaleString()}`, color: netProfit >= 0 ? 'text-teal-600' : 'text-red-500', note: 'Self-employment only' },
              ].map(s => (
                <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-sm text-gray-500 mt-1">{s.label}</p>
                  <p className="text-xs text-gray-400">{s.note}</p>
                </div>
              ))}
            </div>
            {Object.keys(byCategory).length > 0 && (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-semibold text-gray-800 mb-4">Expenses by category</h3>
                <div className="space-y-2">
                  {Object.entries(byCategory).sort(([, a]: any, [, b]: any) => b - a).map(([cat, amount]: any) => (
                    <div key={cat} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-48 truncate">{cat}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-2">
                        <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${Math.min(100, (amount / totalExpenses) * 100)}%` }} />
                      </div>
                      <span className="text-sm font-medium text-gray-700 w-20 text-right">£{amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Expenses */}
        {activeTab === 'expenses' && (
          <div className="space-y-4">
            {!showExpenseForm ? (
              <button onClick={() => setShowExpenseForm(true)}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition">
                + Add expense
              </button>
            ) : (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-medium text-gray-700 mb-4">Add expense</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Category</label>
                    <select value={expForm.category_id} onChange={e => setExpForm(f => ({ ...f, category_id: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Description</label>
                    <input value={expForm.description} onChange={e => setExpForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="e.g. BACP annual membership" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Amount</label>
                    <input type="number" step="0.01" value={expForm.amount} onChange={e => setExpForm(f => ({ ...f, amount: e.target.value }))}
                      placeholder="0.00" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Date</label>
                    <input type="date" value={expForm.date} onChange={e => setExpForm(f => ({ ...f, date: e.target.value }))}
                      onClick={e => (e.target as HTMLInputElement).showPicker?.()}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Tax year</label>
                    <select value={expForm.tax_year} onChange={e => setExpForm(f => ({ ...f, tax_year: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                      {taxYears.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Receipt (optional)</label>
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={e => setReceiptFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-teal-50 file:text-teal-700" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Notes (optional)</label>
                    <input value={expForm.notes} onChange={e => setExpForm(f => ({ ...f, notes: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <button onClick={saveExpense} disabled={savingExp || !expForm.description || !expForm.amount}
                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                    {savingExp ? 'Saving...' : 'Save expense'}
                  </button>
                  <button onClick={() => setShowExpenseForm(false)}
                    className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">Cancel</button>
                </div>
              </div>
            )}
            {yearExpenses.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">No expenses for {selectedTaxYear}</div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex justify-between">
                  <span className="text-xs font-medium text-gray-500">{yearExpenses.length} expenses</span>
                  <span className="text-xs font-medium text-gray-700">Total: £{totalExpenses.toLocaleString()}</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {yearExpenses.map(e => (
                    <div key={e.id} className="flex items-center px-5 py-3 hover:bg-gray-50">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">{e.description}</p>
                        <p className="text-xs text-gray-400">{e.category?.name} · {new Date(e.date).toLocaleDateString('en-GB')}</p>
                      </div>
                      <span className="text-sm font-medium text-gray-800 mr-4">£{e.amount.toFixed(2)}</span>
                      <button onClick={() => deleteExpense(e.id)} className="text-xs text-red-400 hover:text-red-600 transition">Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Income */}
        {activeTab === 'income' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-700">
              Platform income (£{yearPlatformIncome.toLocaleString()}) is included automatically.
              Add any other income here — employed salary, speaking fees, private clients seen elsewhere, etc.
              For employed income, enter whether tax has already been deducted so we calculate correctly.
            </div>

            {!showIncomeForm ? (
              <button onClick={() => setShowIncomeForm(true)}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-sm text-gray-400 hover:border-teal-300 hover:text-teal-500 transition">
                + Add income
              </button>
            ) : (
              <div className="bg-white rounded-xl p-5 shadow-sm">
                <h3 className="font-medium text-gray-700 mb-4">Add income</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Income type</label>
                    <select value={incForm.income_type} onChange={e => setIncForm(f => ({ ...f, income_type: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                      {Object.entries(INCOME_TYPE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-500 mb-1">Description</label>
                    <input value={incForm.description} onChange={e => setIncForm(f => ({ ...f, description: e.target.value }))}
                      placeholder="e.g. University lecturer salary, conference speaking fee"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  {(incForm.income_type === 'employed_pretax' || incForm.income_type === 'employed_posttax') && (
                    <div className="col-span-2">
                      <label className="block text-xs text-gray-500 mb-1">Employer name</label>
                      <input value={incForm.employer_name} onChange={e => setIncForm(f => ({ ...f, employer_name: e.target.value }))}
                        placeholder="e.g. University of London"
                        className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                    </div>
                  )}
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                      Amount {incForm.income_type === 'employed_posttax' ? '(after tax)' : '(gross)'}
                    </label>
                    <input type="number" step="0.01" value={incForm.amount} onChange={e => setIncForm(f => ({ ...f, amount: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Tax already paid on this income</label>
                    <input type="number" step="0.01" value={incForm.tax_already_paid} onChange={e => setIncForm(f => ({ ...f, tax_already_paid: e.target.value }))}
                      placeholder="0.00"
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Date / period</label>
                    <input type="date" value={incForm.date} onChange={e => setIncForm(f => ({ ...f, date: e.target.value }))}
                      onClick={e => (e.target as HTMLInputElement).showPicker?.()}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Tax year</label>
                    <select value={incForm.tax_year} onChange={e => setIncForm(f => ({ ...f, tax_year: e.target.value }))}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                      {taxYears.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                </div>
                {incForm.income_type === 'employed_posttax' && (
                  <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-700">
                    Post-tax income will be included in your total income figure for context but will be excluded from the tax calculation since tax has already been deducted.
                  </div>
                )}
                <div className="flex gap-3 mt-4">
                  <button onClick={saveIncome} disabled={savingInc || !incForm.description || !incForm.amount}
                    className="flex-1 bg-teal-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-teal-700 transition disabled:opacity-50">
                    {savingInc ? 'Saving...' : 'Save income'}
                  </button>
                  <button onClick={() => setShowIncomeForm(false)}
                    className="flex-1 border border-gray-200 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition">Cancel</button>
                </div>
              </div>
            )}

            {yearExtIncome.length === 0 ? (
              <div className="text-center py-12 text-gray-400 bg-white rounded-xl shadow-sm">No other income recorded for {selectedTaxYear}</div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="divide-y divide-gray-50">
                  {yearExtIncome.map(i => (
                    <div key={i.id} className="flex items-center px-5 py-3 hover:bg-gray-50">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-700">{i.description}</p>
                        <p className="text-xs text-gray-400">
                          {INCOME_TYPE_LABELS[i.income_type || 'self_employed']}
                          {i.employer_name && ` · ${i.employer_name}`}
                          {' · '}{new Date(i.date).toLocaleDateString('en-GB')}
                          {i.tax_already_paid > 0 && ` · Tax paid: £${i.tax_already_paid}`}
                        </p>
                      </div>
                      <span className="text-sm font-medium text-gray-800 mr-4">£{i.amount.toFixed(2)}</span>
                      <button onClick={() => deleteIncome(i.id)} className="text-xs text-red-400 hover:text-red-600 transition">Delete</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tax estimate */}
        {activeTab === 'tax' && (
          <div className="space-y-4">
            {taxResult ? (
              <>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xl">{taxResult.flag}</span>
                  <h3 className="font-semibold text-gray-800">{taxResult.country} — Tax estimate {selectedTaxYear}</h3>
                </div>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                  <table className="w-full text-sm">
                    <tbody className="divide-y divide-gray-50">
                      {taxResult.fields.map((field, i) => (
                        <tr key={i} className={field.highlight ? 'bg-teal-50' : 'hover:bg-gray-50'}>
                          <td className="px-5 py-3">
                            <p className={`font-medium ${field.highlight ? 'text-teal-800' : 'text-gray-700'}`}>{field.label}</p>
                            {field.note && <p className="text-xs text-gray-400 mt-0.5">{field.note}</p>}
                          </td>
                          <td className={`px-5 py-3 text-right font-semibold ${field.highlight ? 'text-teal-800 text-base' : 'text-gray-800'}`}>
                            {field.value}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Form references */}
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <p className="text-xs font-medium text-blue-700 mb-2">Forms & deadlines</p>
                  <ul className="space-y-1">
                    {taxResult.formRefs.map((ref, i) => (
                      <li key={i} className="text-xs text-blue-600">• {ref}</li>
                    ))}
                  </ul>
                </div>

                {/* Disclaimer */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <p className="text-xs font-medium text-amber-700 mb-1">⚠ Important disclaimer</p>
                  <p className="text-xs text-amber-600">{taxResult.disclaimer}</p>
                  <p className="text-xs text-amber-600 mt-2 font-medium">
                    These figures are estimates only and do not constitute tax advice.
                    Always consult a qualified tax professional before filing your return.
                  </p>
                </div>

                {/* Download */}
                <button onClick={() => {
                  const lines = [
                    `TAX ESTIMATE — ${taxResult.country}`,
                    `Tax year: ${selectedTaxYear}`,
                    `Generated: ${new Date().toLocaleDateString('en-GB')}`,
                    `Therapist: ${profile.full_name}`,
                    '',
                    'INCOME SUMMARY',
                    `Platform sessions income: £${yearPlatformIncome.toLocaleString()}`,
                    `Other income: £${(selfEmployedExternal + employedPreTax).toLocaleString()}`,
                    `Total expenses: £${totalExpenses.toLocaleString()}`,
                    '',
                    'TAX CALCULATION',
                    ...taxResult.fields.map(f => `${f.label}: ${f.value}`),
                    '',
                    'FORMS & DEADLINES',
                    ...taxResult.formRefs.map(r => `• ${r}`),
                    '',
                    'DISCLAIMER',
                    taxResult.disclaimer,
                    'These are estimates only. Consult a qualified tax professional before filing.',
                  ]
                  const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
                  const a = document.createElement('a')
                  a.href = URL.createObjectURL(blob)
                  a.download = `tax-estimate-${selectedTaxYear}-${profile.full_name?.replace(' ', '-')}.txt`
                  a.click()
                }}
                  className="w-full border border-gray-200 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition">
                  📥 Download tax summary
                </button>
              </>
            ) : (
              <div className="text-center py-12 text-gray-400">Select a country above to see your tax estimate</div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
