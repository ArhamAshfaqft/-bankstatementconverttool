import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, FileText, FileSpreadsheet } from 'lucide-react';
import ConverterTool from '../components/ConverterTool';
import SeoHead from '../components/SeoHead';

export default function QboPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "QuickBooks QBO Statement Converter",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "WebBrowser",
    "offers": {
      "@type": "Offer",
      "price": "0.00",
      "priceCurrency": "USD"
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How do I download bank statements into QuickBooks?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Log in to your online banking portal, go to statement documents or activity history, and choose the download option for Web Connect (.QBO). If your bank only provides PDFs, you can use our local PDF to QBO converter to prepare the file for direct import."
        }
      },
      {
        "@type": "Question",
        "name": "Can I open or edit a .QBO file directly in Excel?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No, Excel cannot natively parse the SGML structure of QuickBooks QBO Web Connect files. To open QBO transaction data in Excel, use our dedicated QBO to CSV converter to translate the logs back into clean spreadsheets."
        }
      },
      {
        "@type": "Question",
        "name": "Is my QuickBooks statement data uploaded to online databases?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "No, all conversion and parsing execute locally inside your browser's memory using HTML5 and JavaScript. The converter processes your file on your device."
        }
      }
    ]
  };

  return (
    <>
      <SeoHead 
        title="Free PDF to QBO Converter | Bank Statements for QuickBooks"
        description="Convert a text-based bank statement PDF to QBO for QuickBooks. Review dates, amounts and account details before exporting a Web Connect file in your browser."
        canonical="https://www.bankstatementconverttool.com/quickbooks-qbo-converter"
        jsonLd={[schema, faqSchema]}
      />
      
      <header className="layout-standard-hero" style={{ background: 'linear-gradient(135deg, #10b981 0%, #064E3B 100%)' }}>
        <div className="container">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '100px', fontWeight: '600', fontSize: '0.85rem', marginBottom: '2rem', color: '#ffffff' }}>
            <BookOpen size={16} /> 100% Free & Local
          </div>
          <h1>Convert Bank Statement PDF to <span>QuickBooks (.QBO)</span></h1>
          <p>Easily convert bank statement PDFs to QBO Web Connect format. Process your transactions securely offline in your web browser.</p>
        </div>
      </header>

      <section className="layout-tool-container">
        <div className="container">
          
          {/* INTENT CROSS-ROUTING BANNERS */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', 
            gap: '1.25rem', 
            marginBottom: '2.5rem',
            maxWidth: '780px',
            margin: '0 auto 2.5rem'
          }}>
            <Link to="/qbo-to-csv-converter" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem', 
              padding: '1.25rem', 
              background: '#ffffff', 
              borderRadius: '16px', 
              border: '1px solid #e2e8f0', 
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(16,185,129,0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05)'; }}
            >
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '10px', 
                background: '#ecfdf5', color: '#10b981', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
              }}>
                <FileText size={20} />
              </div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.15rem' }}>Convert QBO to CSV instead</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Translate a .qbo file back to spreadsheets</div>
              </div>
              <ArrowRight size={16} style={{ marginLeft: 'auto', color: '#10b981' }} />
            </Link>

            <Link to="/csv-to-qbo-converter" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '1rem', 
              padding: '1.25rem', 
              background: '#ffffff', 
              borderRadius: '16px', 
              border: '1px solid #e2e8f0', 
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#10b981'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(16,185,129,0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.05)'; }}
            >
              <div style={{ 
                width: '40px', height: '40px', borderRadius: '10px', 
                background: '#ecfdf5', color: '#10b981', 
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 
              }}>
                <FileSpreadsheet size={20} />
              </div>
              <div>
                <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0f172a', marginBottom: '0.15rem' }}>Convert CSV to QBO instead</div>
                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Map spreadsheet rows directly into QBO</div>
              </div>
              <ArrowRight size={16} style={{ marginLeft: 'auto', color: '#10b981' }} />
            </Link>
          </div>

          <ConverterTool defaultFormat="qbo" />
        </div>
      </section>

      <section className="section section-alt">
        <div className="container workflow-body">
          <h2>How to convert a bank statement PDF to QBO</h2>
          <ol>
            <li>Choose a PDF with selectable text. If you already have a spreadsheet, use the <Link to="/csv-to-qbo-converter">CSV to QBO converter</Link>.</li>
            <li>Check Date, Description and Amount, or separate Debit and Credit columns. Use YYYY-MM-DD dates. Compare a deposit and a withdrawal against the PDF to catch reversed signs.</li>
            <li>Choose QuickBooks (.qbo) and select Export. Supply the institution name, financial institution ID, routing ID and account ID. These identifiers go into the file. Keep it private.</li>
            <li>Check that your bank and software accept this file type. Compare the date range against previous imports to avoid overlapping transactions.</li>
          </ol>
          <h2>What if the QBO file is rejected?</h2>
          <p>Check the account identifiers against information from your bank. If your bank offers its own Web Connect download, try that first. For a spreadsheet review, <Link to="/qbo-to-csv-converter">open the QBO data as CSV</Link> and check the rows before retrying.</p>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="section" style={{ borderTop: '1px solid #e2e8f0' }}>
        <div className="container" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', marginBottom: '2.5rem' }}>Frequently Asked Questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '12px' }}>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>How do I download bank statements into QuickBooks?</h4>
              <p style={{ color: '#475569', margin: 0, fontSize: '0.95rem', lineHeight: '1.5' }}>Log in to your online banking portal, go to statement documents or activity history, and choose the download option for Web Connect (.QBO). If your bank only provides PDFs, you can use our local PDF to QBO converter to prepare the file for direct import.</p>
            </div>
            <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '12px' }}>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Can I open or edit a .QBO file directly in Excel?</h4>
              <p style={{ color: '#475569', margin: 0, fontSize: '0.95rem', lineHeight: '1.5' }}>No, Excel cannot natively parse the SGML structure of QuickBooks QBO Web Connect files. To open QBO transaction data in Excel, use our dedicated QBO to CSV converter to translate the logs back into clean spreadsheets.</p>
            </div>
            <div style={{ padding: '1.5rem', background: '#f8fafc', borderRadius: '12px' }}>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>Is my QuickBooks statement data uploaded to online databases?</h4>
              <p style={{ color: '#475569', margin: 0, fontSize: '0.95rem', lineHeight: '1.5' }}>No, all conversion and parsing execute locally inside your browser's memory using HTML5 and JavaScript. The converter processes your file on your device.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
