export const guides = {
  match: {
    title:'Free Bank Reconciliation Tool | Match Bank and Ledger CSV',
    description:'Compare a bank statement PDF or CSV with your ledger CSV. Find missing entries, review ambiguous matches and download an Excel reconciliation report.',
    intro:'Compare your bank statement with your ledger. See which transactions line up and which ones need a closer look.',
    steps:['Choose one account and currency. Export the ledger as CSV and use a matching statement period. Include a few extra days if payments post late.',
      'Map the columns on each side. A withdrawal must have the same negative sign in both files. Check the source previews before accepting the suggested mappings.',
      'Start with exact dates. Expand the posting window if needed, then investigate bank-only and ledger-only rows. Review suggested pairs against references before updating your books.'],
    example:'A 48.50 payment dated October 2 in the ledger clears on October 3. A one-day window can pair them. If a second 48.50 payment falls inside that window, all competing entries are marked Review. Filter by the amount in the downloaded sheet to compare references.',
    faq:[['Can I reconcile a PDF with an Excel ledger?', 'Choose a selectable-text PDF for the bank side. Save the ledger worksheet as CSV first. Remove opening balances and totals from the transaction list.'],
      ['Does a pair prove the balances agree?', 'No. The report compares equal signed amounts and dates. It cannot confirm the payee, opening balance or split deposits. Compare the closing balances separately.']],
    link:'/bank-statement-balance-check', label:'Check running balances'
  },
  quick: {
    title:'Free QuickBooks Online CSV Formatter | Bank Transactions',
    description:'Format bank transactions for QuickBooks Online. Map a CSV or text PDF to three or four columns, choose date order and preview the CSV before downloading.',
    intro:'Turn bank rows into a three-column or four-column CSV for QuickBooks Online. Preview the signs and dates before importing.',
    steps:['Select a bank CSV with headers or a text-based statement PDF. Remove account summaries and opening balances from your source first.',
      'Map date and description. For separate source columns, identify withdrawals and deposits by checking a known payment. Pick the input date order independently of the output format.',
      'Choose a layout and compare a payment and deposit with your original. Download CSV and confirm the account, dates and amounts in the import preview.'],
    example:'In the signed layout a 24.50 payment becomes -24.50 and a 250 deposit becomes 250.00. In the four-column layout the payment goes in Credit and the deposit in Debit, following Intuit’s US bank example. The other cell stays blank.',
    faq:[['Is this the same as converting CSV to QBO?', 'No. This produces a spreadsheet-style CSV for manual mapping. A QBO Web Connect file uses a different format and requires bank identifiers.'],
      ['What if the signs are reversed?', 'Check the source mapping and compare a known deposit. Use Reverse signs only when the entire file uses the opposite convention. Credit card accounts may use different signs.']],
    link:'/csv-to-qbo-converter', label:'Create a QBO file instead'
  },
  qif: {
    title:'Free QIF to CSV and Excel Converter | Quicken Transactions',
    description:'Convert Quicken QIF bank, cash or credit card transactions to CSV or XLSX. Preview dates, payees, categories, amounts and memos in your browser.',
    intro:'Open Quicken transactions in Excel or Google Sheets. Keep the account, category, memo and check number with each payment.',
    steps:['Export a bank, cash or credit card account as a QIF file. Use a text-based .qif export, not a Quicken backup or QDF file.',
      'Choose the order used in the source dates. The preview uses year-month-day. Check a known date and the first and last amounts.',
      'Choose Excel to keep check numbers as text or CSV for another import. Compare the transaction count with the original account register.'],
    example:'A QIF entry with POffice Supply, T-24.50 and LStationery becomes a row with Office Supply as the payee, -24.50 as the amount and Stationery as the category. A memo fills in when the payee is missing.',
    faq:[['How are split transactions handled?', 'Each transaction appears once at its total value. Splits are labeled in the category column. Individual split details, investment trades and reconciliation histories are outside this export.'],
      ['How do two-digit years work?', '00 through 50 map to 2000 through 2050. Higher values map to 1951 through 1999. For older data, use four-digit years in the source.']],
    link:'/qif-to-qbo-converter', label:'Convert QIF to QuickBooks'
  },
  duplicates: {
    title:'Free Duplicate Bank Transaction Finder | CSV and PDF',
    description:'Find possible duplicate transactions by date, amount and description in a bank CSV or PDF. Review grouped rows and export a checklist to Excel or CSV.',
    intro:'Group repeated transactions in one statement and trace them back to the source rows. Your original records stay intact.',
    steps:['Choose one account and currency. For overlapping exports, combine rows under one header and keep the original files for comparison.',
      'Start with the description check. Matching ignores capitalization and extra spaces. Try date and amount alone to catch changes in merchant wording.',
      'Compare each flagged group against the statement, references and running balance. Export the candidates for review. No rows are deleted.'],
    example:'Two charges of 12.50 from Corner Cafe on October 2 appear together. A 12.50 refund has the opposite sign and stays separate. Two genuine purchases at the same cafe can also match.',
    faq:[['Will this find recurring subscriptions?', 'It compares rows on the same calendar date. Payments a month apart are excluded, even if the amounts match.'],
      ['Why is the report empty?', 'No repeated keys were found under the current settings. Check the date order, try the broader match and verify that the file covers both transactions.']],
    link:'/batch-bank-statement-converter', label:'Combine statement PDFs'
  },
  rules: {
    title:'Free Bank Transaction Categorizer | CSV and PDF Expenses',
    description:'Categorize bank transactions with editable merchant rules. Review uncategorized expenses and export labeled transactions to Excel or CSV without an account.',
    intro:'Turn merchant descriptions into categories you choose. See the exact rule behind every label and download the results.',
    steps:['Choose a CSV or text statement PDF and check the amount signs. Include a description column with the merchant or payee.',
      'Enter one keyword = category rule per line. Use specific names above general ones. Matches ignore capitalization and use the first matching phrase.',
      'Review unmatched transactions and add rules as needed. Download the labeled table before closing the tab. Rules and files are kept only in this page session.'],
    example:'Put Corner Cafe = Meals above Cafe = Coffee. A payment with CORNER CAFE in its description receives Meals. A different cafe receives Coffee. The matched rule column explains the choice.',
    faq:[['Can I use my own category names?', 'Yes. Change the text after the equals sign. A keyword may match part of a word, so check short keywords carefully.'],
      ['Are deposits and refunds included?', 'Yes. Rules use descriptions for both positive and negative transactions. Inspect the signs before grouping totals. A suggested label does not establish tax treatment.']],
    link:'/visualizer', label:'Visualize statement spending'
  }
};
