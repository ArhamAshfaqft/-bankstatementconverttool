import Papa from 'papaparse';

export function readCsv(text) {
  const {data, errors} = Papa.parse(text, {skipEmptyLines: 'greedy', delimitersToGuess: [',',';','\t','|']});
  if (errors.length || data.length < 2 || data[0].length < 3) throw Error('Use a CSV with a header and at least three columns.');
  if (data.some(row => row.length !== data[0].length)) throw Error('The CSV has uneven columns. Check quoted descriptions and separators.');
  return data;
}

export function columns(headers) {
  const find = pattern => headers.findIndex(h => pattern.test(h.trim()));
  const debit = find(/^(debits?|withdrawals?|money out|outflow)( amount)?$/i);
  const credit = find(/^(credits?|deposits?|money in|inflow)( amount)?$/i);
  return {date: find(/date/i), description: find(/description|details|payee|merchant|narrative|memo|particulars/i),
    amount: find(/^(transaction |signed |net )?amount\b/i), debit, credit,
    split: debit >= 0 && credit >= 0, order: 'mdy', reverse: false};
}

function cents(input) {
  let value = input.trim().replace(/^([$£€])\s*/, '').replace(/^(-)[$£€]/, '-');
  if (/^\(.*\)$/.test(value)) value = '-' + value.slice(1,-1).replace(/^[$£€]/,'');
  if (!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(value)) throw Error('Check the amount. Use a decimal point and up to two decimals.');
  const [whole, fraction=''] = value.replace(/[,+-]/g,'').split('.');
  const n = Number(whole + fraction.padEnd(2,'0'));
  if (!Number.isSafeInteger(n) || n > 99999999999999) throw Error('Amount is too large.');
  return value.startsWith('-') ? -n : n;
}
const money = n => (n / 100).toFixed(2);

function iso(input, order) {
  const parts = input.trim().split(/[.\/'-]/).map(s => s.trim());
  if (parts.length !== 3 || !parts.every(s => /^\d{1,4}$/.test(s))) throw Error('Expected a calendar date.');
  const [y,m,d] = parts[0].length === 4 ? parts : [parts[2], parts[order === 'mdy' ? 0 : 1], parts[order === 'mdy' ? 1 : 0]];
  const year = y.length === 2 ? Number(y) + (Number(y) > 50 ? 1900 : 2000) : Number(y);
  const date = new Date(Date.UTC(year,Number(m)-1,Number(d)));
  if (year < 1000 || year > 9999 || date.getUTCFullYear() !== year || date.getUTCMonth()+1 !== +m || date.getUTCDate() !== +d) throw Error('Invalid date. Check the month and day order.');
  return date.toISOString().slice(0,10);
}

export function balanceMarker(row,map) {
  const indexes = map.split ? [map.debit,map.credit] : [map.amount];
  return /^(opening|closing|beginning|ending|starting) balance$/i.test(row[map.description]?.trim())
    && indexes.every(i => i >= 0 && row[i]?.trim() === '');
}

export function transactions(table, map) {
  const fields = [map.date,map.description,...(map.split ? [map.debit,map.credit] : [map.amount])];
  if (fields.includes(-1) || new Set(fields).size !== fields.length) throw Error('Select a distinct source column for each field.');
  const entries = table.slice(1).map((r,i) => {
    if (balanceMarker(r,map)) return null;
    try {
      const description = r[map.description].trim();
      if (!description) throw Error('A description is missing.');
      let amount;
      if (map.split) {
        const debit = cents(r[map.debit].trim() || '0'), credit = cents(r[map.credit].trim() || '0');
        if (debit < 0 || credit < 0 || (debit && credit) || !(debit || credit)) throw Error('Use one positive withdrawal or deposit per row.');
        amount = credit - debit;
      } else amount = cents(r[map.amount]);
      return {row:i+2, date:iso(r[map.date],map.order), description, amount:map.reverse ? -amount : amount};
    } catch(e) { throw Error('Row ' + (i+2) + ' · ' + e.message); }
  }).filter(Boolean);
  if (!entries.length) throw Error('No transactions found after excluding balance markers.');
  return entries;
}

export function qifTable(text,order) {
  const table = [['Date','Description','Amount','Account','Category','Memo','Check No.','Cleared']];
  let type = 'bank', account = '', fields = {};
  function finish() {
    if (!Object.keys(fields).length) return;
    if (type === 'account') account = fields.N || '';
    else if (['bank','cash','ccard'].includes(type)) {
      try {
        table.push([iso(fields.D || '',order), fields.P || fields.M || '', money(cents(fields.T || fields.U || '')),account,
          fields.S ? 'Split (total only)' : fields.L || '', fields.M || '',fields.N || '',fields.C || '']);
      } catch(e) { throw Error('QIF transaction ' + table.length + ' · ' + e.message); }
    } else if (!['cat','class','memorized','payee'].includes(type)) throw Error('Export bank, cash or credit card transactions without investment or other sections.');
    fields = {};
  }
  for (const raw of text.split(/\r\n?|\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line === '^') finish();
    else if (line.startsWith('!')) {
      finish();
      if (/^!(type:|account)/i.test(line)) type = line.replace(/^!(type:)?/i,'').toLowerCase();
    } else fields[line[0]] = line.slice(1).trim();
  }
  finish();
  if (table.length === 1) throw Error('No bank transactions found in this QIF.');
  return table;
}

const base = ['Date','Description','Amount'];
const cells = r => [r.date,r.description,money(r.amount)];
export function quickbooks(rows, four, dayFirst) {
  return [['Date','Description',...(four ? ['Credit','Debit'] : ['Amount'])], ...rows.map(r => {
    if (!r.amount) throw Error('Row ' + r.row + ' has a zero amount. Check the original before importing.');
    const [y,m,d] = r.date.split('-');
    return [(dayFirst ? [d,m,y] : [m,d,y]).join('/'),r.description,
      ...(four ? [r.amount < 0 ? money(-r.amount) : '',r.amount > 0 ? money(r.amount) : ''] : [money(r.amount)])];
  })];
}

// Match only mutually unique candidates. Repeated amounts must be reviewed, never paired by file order.
export function reconcile(bank, ledger, days) {
  function candidates(rows, other) {
    const buckets = new Map();
    const day = r => Date.parse(r.date)/86400000;
    for (const r of other) {
      const key = r.amount + ':' + day(r);
      if (!buckets.has(key)) buckets.set(key,[]);
      buckets.get(key).push(r);
    }
    return rows.map(r => {
      let found;
      for (let offset=-days; offset<=days; offset++) {
        const group = buckets.get(r.amount + ':' + (day(r)+offset));
        if (!group) continue;
        if (found || group.length > 1) return 'review';
        found = group[0];
      }
      return found;
    });
  }
  const forward = candidates(bank,ledger), back = candidates(ledger,bank);
  const result = [['Status','Bank row',...base,'Ledger row','Ledger date','Ledger description','Ledger amount']];
  const block = r => r ? [String(r.row),...cells(r)] : ['','','',''];
  const reverse = new Map(ledger.map((row,i)=>[row,back[i]]));
  const used = new Set();
  bank.forEach((r,i) => {
    const match = forward[i];
    const unique = match && match !== 'review' && reverse.get(match) === r;
    if (unique) used.add(match);
    result.push([unique ? 'Suggested pair' : match ? 'Review' : 'Bank only', ...block(r),...block(unique ? match : null)]);
  });
  ledger.forEach((r,i) => {
    if (!used.has(r)) result.push([back[i] ? 'Review' : 'Ledger only',...block(null),...block(r)]);
  });
  return result;
}

export function duplicates(rows,broad) {
  const groups = new Map();
  for (const r of rows) {
    const key = [r.date,r.amount,broad ? '' : r.description.toLowerCase().replace(/\s+/g,' ')].join('|');
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(r);
  }
  const table = [['Group','Source row',...base]];
  let id = 0;
  for (const group of groups.values()) if (group.length > 1) {
    id++;
    for (const r of group) table.push([String(id),String(r.row),...cells(r)]);
  }
  return table;
}

export function categorize(rows,rules) {
  const pairs = rules.split('\n').filter(s=>s.trim()).map(line => {
    const pair = line.split('=').map(s=>s.trim());
    if (pair.length !== 2 || !pair.every(Boolean)) throw Error('Use one merchant = category rule per line.');
    return [pair[0].toLowerCase(),pair[1]];
  });
  return [[...base,'Category','Matched rule'],...rows.map(r=>{
    const description = r.description.toLowerCase();
    const rule = pairs.find(([keyword])=>description.includes(keyword));
    return [...cells(r),rule?.[1] || 'Uncategorized',rule?.[0] || ''];
  })];
}
