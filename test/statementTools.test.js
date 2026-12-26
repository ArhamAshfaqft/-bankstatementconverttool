import test from 'node:test';
import assert from 'node:assert/strict';
import {readCsv,columns,transactions,reconcile,duplicates,quickbooks,qifTable,categorize} from '../src/lib/statementTools.js';
import {generateFileBlob} from '../src/lib/exportData.js';
import JSZip from 'jszip';

const rows = (csv,options) => {
  const data = readCsv(csv);
  return transactions(data,{...columns(data[0]),...options});
};
const source = 'Date,Description,Amount\n2026-01-03,Corner Cafe,-12.50\n2026-01-03,CORNER  CAFE,-12.50\n2026-01-03,Corner Cafe,12.50\n2026-01-05,Invoice,125.00';

test('CSV preserves quoted descriptions, decimal cents and withdrawals',()=>{
  const data=rows('Date,Payee,Withdrawals,Deposits\n31/12/2024,"Store, Inc.","1,020.39",\n01/02/2025,Bank,,10.02',{order:'dmy'});
  assert.deepEqual(data.map(r=>[r.date,r.description,r.amount]),[['2024-12-31','Store, Inc.',-102039],['2025-02-01','Bank',1002]]);
  assert.equal(rows('Date;Details;Amount\n01/02/2025;Cafe;($1.20)')[0].amount,-120);
});
test('rejects ambiguous mappings, missing payments, bad dates and uneven CSV',()=>{
  assert.throws(()=>rows(source,{description:0}),/distinct/);
  assert.throws(()=>rows(source.replace('01-03','02-30')),/Invalid date/);
  assert.throws(()=>rows(source.replace('-12.50','12.509')),/Row 2/);
  assert.throws(()=>rows('Date,Payee,Debit,Credit\n2025-05-03,Cafe,20,12'),/one positive/);
  assert.throws(()=>readCsv(source+',extra'),/uneven/);
});
test('QuickBooks maps a bank payment to Credit and deposit to Debit with independently formatted dates',()=>{
  const data=rows(source);
  assert.deepEqual(quickbooks(data,true,true)[1],['03/01/2026','Corner Cafe','12.50','']);
  assert.deepEqual(quickbooks(data,true,false)[3],['01/03/2026','Corner Cafe','','12.50']);
  assert.equal(quickbooks(data,false,true)[1][2],'-12.50');
  assert.throws(()=>quickbooks(rows(source.replace('125.00','0')),false,true),/zero/);
});
test('ambiguous reconciliation keeps every candidate and never reuses a ledger row',()=>{
  const a=rows(source),b=rows('Date,Payee,Amount\n2026-01-03,Cafe,-12.50\n2026-01-06,Client,125\n2026-01-09,Tax,-14.30');
  const report=reconcile(a,b,1);
  assert.deepEqual(report.slice(1).map(r=>r[0]),['Review','Review','Bank only','Suggested pair','Review','Ledger only']);
  assert.equal(report[4][5],'3');
  assert.equal(reconcile(a,b,0).length,8);
  assert.equal(reconcile(b,a,1).filter(r=>r[0]==='Suggested pair').length,1);
});
test('duplicate matching keeps refunds separate and can ignore merchant text',()=>{
  const data=rows(source+'\n2026-01-03,Another merchant,-12.50');
  assert.deepEqual(duplicates(data,false).slice(1).map(r=>r[1]),['2','3']);
  assert.equal(duplicates(data,true).length,4);
  assert.equal(duplicates(data.slice(2),false).length,1);
});
test('merchant rules are case-insensitive, ordered and preserve unknown transactions',()=>{
  const table=categorize(rows(source),'corner = Meals\nCafe = Other');
  assert.deepEqual(table[2].slice(3),['Meals','corner']);
  assert.equal(table[4][3],'Uncategorized');
  assert.throws(()=>categorize(rows(source),'=invalid'),/merchant/);
});
test('QIF respects account sections, date order, split totals and missing final delimiter',()=>{
  const table=qifTable("!Account\r\nNChecking\r\nTBank\r\n^\r\n!Type:Bank\nD01/02'25\nT-15.00\nPShop\nSFood\n$-10\nSTea\n$-5\n^\nD03/02/2025\nU240.50\nMPay",'dmy');
  assert.equal(table.length,3);
  assert.deepEqual(table[1].slice(0,5),['2025-02-01','Shop','-15.00','Checking','Split (total only)']);
  assert.deepEqual(table[2].slice(0,3),['2025-02-03','Pay','240.50']);
  assert.throws(()=>qifTable('!Type:Invst\nD10/01/2025\nT20\n^','mdy'),/investment/);
});
test('spreadsheet exports preserve signed numbers and escape formula-like merchant labels',async()=>{
  const table=categorize(rows(source),'Cafe = @test');
  const csv=await (await generateFileBlob(table,'csv')).text();
  assert.ok(csv.includes("'@test"));
  const blob=await generateFileBlob(table,'excel');
  const xml=await (await JSZip.loadAsync(await blob.arrayBuffer())).file('xl/worksheets/sheet1.xml').async('string');
  assert.ok(xml.includes('<v>-12.50</v>'));
  assert.ok(!xml.includes('<f>'));
});

test('balance markers are excluded without renumbering the source or dropping actual payments',()=>{
  const data=rows('Date,Description,Amount\n2026-01-01,Starting Balance,\n2026-01-02,Payment,-5.00\n2026-01-03,Closing Balance,7.00');
  assert.equal(data.length,2);
  assert.deepEqual(reconcile(data,data,0)[1],['Suggested pair','3','2026-01-02','Payment','-5.00','3','2026-01-02','Payment','-5.00']);
});
