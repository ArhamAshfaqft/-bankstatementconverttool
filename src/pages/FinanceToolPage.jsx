import React, {useMemo, useState} from 'react';
import { Link } from 'react-router-dom';
import {UploadCloud, Lock, Download, ArrowRight, RotateCcw, FileSpreadsheet} from 'lucide-react';
import SeoHead from '../components/SeoHead';
import {financeTools} from '../data/financeTools';
import {guides} from '../data/financeGuides';
import {downloadFile} from '../lib/exportData';
import {extractTableFromPdf} from '../lib/pdfParser';
import {balanceMarker,readCsv, columns, transactions, qifTable, reconcile, quickbooks, duplicates, categorize} from '../lib/statementTools';
import './financeTools.css';

const sample = [
  ['Date','Description','Amount'],
  ['2026-10-02','Corner Cafe','-12.50'],
  ['2026-10-02','CORNER CAFE','-12.50'],
  ['2026-10-03','Office Supply','-48.50'],
  ['2026-10-04','Client transfer','250.00'],
  ['2026-10-05','Station kiosk','-7.25']
];
const ledger = [sample[0],sample[1],['2026-10-02','Office invoice','-48.50'],sample[4],['2026-10-06','Postage','-4.00']];
const sampleQif = "!Type:Bank\nD10/02/2026\nPOffice Supply\nT-24.50\nLStationery\nMPrinter paper\n^\nD10/04/2026\nPClient transfer\nT250.00\nLIncome\n^";
const source = (data,name) => ({data,name,map:typeof data === 'string' ? {order:'mdy'} : columns(data[0])});
const defaults = {days:1, four:false, dayFirst:true, broad:false,rules:'Corner Cafe = Meals\nOffice Supply = Supplies\nClient transfer = Income'};
const labels = {date:'Date',description:'Description',amount:'Signed amount',debit:'Withdrawal',credit:'Deposit'};

function Grid({rows}) {
  return <div className="ft-scroll" tabIndex={0}><table>
    <thead><tr>{rows[0].map((v,i)=><th key={i}>{v || 'Column '+(i+1)}</th>)}</tr></thead>
    <tbody>{rows.slice(1).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody>
  </table></div>;
}

function InputCard({file,onChange,label,accept,disabled,onFile}) {
  const map = file?.map;
  const markers = file && Array.isArray(file.data) ? file.data.filter((r,i)=>i && balanceMarker(r,map)).length : 0;
  const change = props => onChange({...file,map:{...map,...props}});
  return <div className="ft-input">
    <label className="ft-upload">
      <UploadCloud size={25} aria-hidden="true"/>
      <strong>{label}</strong>
      <span>{file?.name || accept.toUpperCase().replaceAll('.', '').replace(',', ' or ')}</span>
      <input type="file" accept={accept} disabled={disabled} aria-label={label} onChange={e=>{
        const picked=e.target.files[0]; e.target.value=''; if(picked) onFile(picked);
      }}/>
    </label>
    {file && <>
      <div className="ft-fields">
        <label>Input dates<select value={map.order} onChange={e=>change({order:e.target.value})}>
          <option value="mdy">MM/DD/YYYY or ISO</option><option value="dmy">DD/MM/YYYY or ISO</option>
        </select></label>
        {typeof file.data !== 'string' && <>
          <label>Amount layout<select value={map.split ? 'split':'single'} onChange={e=>change({split:e.target.value==='split'})}>
            <option value="single">Signed amount</option><option value="split">Withdrawal + deposit</option>
          </select></label>
          {['date','description',...(map.split ? ['debit','credit']:['amount'])].map(k=>
            <label key={k}>{labels[k]}<select value={map[k]} onChange={e=>change({[k]:Number(e.target.value)})}>
              <option value={-1}>Choose column</option>
              {file.data[0].map((h,i)=><option key={i} value={i}>{i+1}. {h}</option>)}
            </select></label>)}
        </>}
      </div>
      {typeof file.data !== 'string' && <>
        <label className="ft-check"><input type="checkbox" checked={map.reverse} onChange={e=>change({reverse:e.target.checked})}/>Reverse signs</label>
        <details><summary>Source preview · {file.data.length-1} rows</summary><Grid rows={file.data.slice(0,5)}/></details>
        {markers>0 && <p className="ft-note">Excluded {markers} opening or closing balance rows with no transaction amount.</p>}
        {file.data._balanceWarnings?.length > 0 && <p role="alert">Running balances may differ. Compare extracted amounts with the PDF.</p>}
      </>}
    </>}
  </div>;
}

function makeReport(id,files,options) {
  if (!files[0] || (id==='match' && !files[1])) return null;
  if (id==='qif') return qifTable(files[0].data, files[0].map.order);
  const [a,b] = files.map((file,i)=>{
    try { return transactions(file.data,file.map); }
    catch(e) { throw Error((i ? 'Ledger · ':'Statement · ')+e.message); }
  });
  if (id==='match') return reconcile(a,b,options.days);
  if (id==='duplicates') return duplicates(a,options.broad);
  if (id==='quick') return quickbooks(a,options.four,options.dayFirst);
  return categorize(a,options.rules);
}

function Results({tool,table}) {
  const [page,setPage] = useState(0);
  const [error,setError] = useState('');
  const last = Math.ceil((table.length-1)/20)-1;
  const current = Math.min(last,page);
  const stats = new Map();
  for (const row of table.slice(1)) {
    const key = tool.id==='rules' ? row[3] : tool.id==='match' ? row[0] : null;
    if (key) stats.set(key,(stats.get(key)||0)+1);
  }
  async function save(format) {
    try { setError(''); await downloadFile(table,tool.slug,format); }
    catch { setError('Could not create the download. Try a smaller file.'); }
  }
  return <section className="ft-results">
    <h2 aria-live="polite">{table.length===1 ? 'No possible duplicates found' : 'Report preview · '+(table.length-1)+' rows'}</h2>
    {stats.size>0 && <div className="ft-tags">{[...stats].map(([k,n])=><span key={k}>{k} · {n}</span>)}</div>}
    {table.length>1 && <>
      <Grid rows={[table[0],...table.slice(1+current*20,21+current*20)]}/>
      {last>0 && <div className="ft-actions">
        <button disabled={!current} onClick={()=>setPage(current-1)}>Previous</button>
        <span>Page {current+1} of {last+1}</span>
        <button disabled={current===last} onClick={()=>setPage(current+1)}>Next</button>
      </div>}
      <div className="ft-actions">
        <button className="btn btn-primary" onClick={()=>save('csv')}><Download size={16}/>Download CSV</button>
        {tool.id!=='quick' && <button className="btn btn-outline" onClick={()=>save('excel')}><FileSpreadsheet size={16}/>Download Excel</button>}
      </div>
      {error && <p role="alert">{error}</p>}
    </>}
  </section>;
}

function Workspace({tool}) {
  const {id}=tool;
  const [files,setFiles]=useState([]);
  const [options,setOptions]=useState(defaults);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [example,setExample]=useState(false);
  const update = patch => setOptions({...options,...patch});
  function replace(index,value) {
    setFiles(old=>{const next=old.slice(); next[index]=value; return next;});
  }
  function loadExample() {
    const items=[source(id==='qif' ? sampleQif : sample,'Example statement')];
    if(id==='match') items.push(source(ledger,'Example ledger'));
    setError(''); setExample(true); setFiles(items); setOptions(defaults);
  }
  async function load(file,index) {
    setBusy(true); setError('');
    if(example) {setFiles([]); setExample(false);}
    else replace(index,null);
    try {
      const ext=file.name.split('.').pop().toLowerCase();
      if(file.size>20*1024*1024) throw Error('Choose a file under 20 MB.');
      let data;
      if(id==='qif' && ext==='qif') data=await file.text();
      else if(id!=='qif' && ext==='csv') data=readCsv(await file.text());
      else if(id!=='qif' && index===0 && ext==='pdf') {
        try { data=await extractTableFromPdf(file); }
        catch { throw Error('Could not read this PDF. Try an unlocked PDF with selectable text.'); }
        if(!data || data.length<2) throw Error('No rows found. Use a text PDF or CSV.');
      } else throw Error('Choose one of the listed file types.');
      replace(index,source(data,file.name));
    } catch(e) { setError(e.message); }
    finally { setBusy(false); }
  }
  const report=useMemo(()=>{
    try {return {table:makeReport(id,files,options)};}
    catch(e) {return {error:e.message};}
  },[files,options,id]);
  const active=files.some(Boolean);
  return <div className="ft-panel">
    <div className="ft-bar">
      <span><Lock size={15}/>Processed in this tab</span>
      {active ? <button disabled={busy} onClick={()=>{setFiles([]);setError('');setOptions(defaults);setExample(false);}}><RotateCcw size={15}/>Start over</button>
        : <button disabled={busy} onClick={loadExample}>Try an example <ArrowRight size={15}/></button>}
    </div>
    {example && <p className="ft-note">Fictional sample data. Choosing your own file clears the sample.</p>}
    <div className="ft-inputs">
      {(id==='match' ? ['Choose bank statement','Choose ledger CSV']:[id==='qif'?'Choose a QIF file':'Choose a bank statement']).map((label,i)=>
        <InputCard key={label} label={label} file={files[i]} disabled={busy} accept={i ? '.csv':id==='qif'?'.qif':'.csv,.pdf'}
          onFile={file=>load(file,i)} onChange={file=>replace(i,file)}/>)}
    </div>
    <p className="ft-note">{id==='qif' ? 'Bank, cash or credit card records. Split totals only.' : 'Use CSV with headers or a text PDF. Use one currency and a decimal point. Check dates and signs.'} Up to 20 MB per file.</p>
    {busy && <p role="status">Reading file…</p>}
    {error && <p role="alert">{error}</p>}
    {active && <div className="ft-options">
      {id==='match' && <label>Posting date window<select value={options.days} onChange={e=>update({days:+e.target.value})}>
        {[0,1,2,3,5,7].map(d=><option key={d} value={d}>{d ? 'Within '+d+(d===1?' day':' days'):'Exact date'}</option>)}
      </select></label>}
      {id==='quick' && <>
        <label>QuickBooks layout<select value={+options.four} onChange={e=>update({four:!!+e.target.value})}>
          <option value="0">3 columns · Signed amount</option><option value="1">4 columns · Credit and debit</option>
        </select></label>
        <label>Output dates<select value={+options.dayFirst} onChange={e=>update({dayFirst:!!+e.target.value})}>
          <option value="1">DD/MM/YYYY</option><option value="0">MM/DD/YYYY</option>
        </select></label>
      </>}
      {id==='duplicates' && <label className="ft-check"><input type="checkbox" checked={options.broad} onChange={e=>update({broad:e.target.checked})}/>Match date and amount only</label>}
      {id==='rules' && <label>Merchant rules · First match wins<textarea rows={4} value={options.rules} onChange={e=>update({rules:e.target.value})}/></label>}
    </div>}
    {report.error && <p role="alert">{report.error}</p>}
    {!busy && !error && report.table && <Results tool={tool} table={report.table}/>}
  </div>;
}

export default function FinanceToolPage({tool}) {
  const guide=guides[tool.id];
  const canonical='https://www.bankstatementconverttool.com/'+tool.slug;
  return <div className="ft">
    <SeoHead title={guide.title} description={guide.description} canonical={canonical}/>
    <header>
      <Link to="/">StatementToCSV</Link> / Free tools
      <h1>{tool.name}</h1>
      <p>{guide.intro}</p>
    </header>
    <Workspace tool={tool}/>
    <article>
      <h2>How to use the {tool.name}</h2>
      <ol>{guide.steps.map(step=><li key={step}>{step}</li>)}</ol>
      <aside><strong>Worked example</strong><p>{guide.example}</p></aside>
      {tool.id==='quick' && <p>Compare your output with <a href="https://quickbooks.intuit.com/learn-support/en-us/help-article/bank-transactions/format-csv-files-excel-bank-transactions-quickbooks/L4BjLWckq_US_en_US">Intuit’s US CSV format examples</a>.</p>}
      <h2>Common questions</h2>
      {guide.faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      <h2>Related tools</h2>
      <div className="ft-links"><Link to={guide.link}>{guide.label}</Link>
        {financeTools.filter(t=>t.id!==tool.id).map(t=><Link key={t.id} to={'/'+t.slug}>{t.name}</Link>)}
      </div>
    </article>
  </div>;
}
