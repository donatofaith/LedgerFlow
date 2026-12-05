import test from 'node:test';
import assert from 'node:assert/strict';
import {payrollTotals} from '../lib/payroll.mjs';
test('manual gross deductions and net are exact',()=>{const p=payrollTotals('1000.10',[{label:'Bonus',amount:'25.25'}],[{label:'Tax',amount:'100.05'}],'USD');assert.equal(p.gross_minor,'102535');assert.equal(p.deduction_minor,'10005');assert.equal(p.net_minor,'92530')});
test('zero and international scales',()=>{assert.equal(payrollTotals('0',[],[],'JPY').net_minor,'0');assert.equal(payrollTotals('2.123',[],[],'KWD').net_minor,'2123');assert.throws(()=>payrollTotals('1.1',[],[],'JPY'))});
test('invalid amounts and negative net rejected',()=>{assert.throws(()=>payrollTotals('10',[],[{label:'Tax',amount:'11'}],'USD'));assert.throws(()=>payrollTotals('-1',[],[],'USD'));assert.throws(()=>payrollTotals('1',[{label:'',amount:'1'}],[],'USD'))});
