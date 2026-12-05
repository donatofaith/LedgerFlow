export type PayrollEntry={label:string;amount:string};
export type PayrollLine=PayrollEntry & {amount_minor:string};
export function payrollTotals(basic:string,earnings:PayrollEntry[],deductions:PayrollEntry[],currency:string):{basic_minor:string;earnings:PayrollLine[];deductions:PayrollLine[];gross_minor:string;deduction_minor:string;net_minor:string};
