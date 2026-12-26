import React from 'react';
import SeoHead from '../components/SeoHead';
import ConverterTool from '../components/ConverterTool';
import { Link } from 'react-router-dom';
import { Zap, CheckCircle, FileSpreadsheet } from 'lucide-react';
import FaqSection from '../components/FaqSection';

export default function PdfToExcelPage() {
  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "PDF to Excel Bank Statement Converter",
    "applicationCategory": "FinanceApplication",
    "operatingSystem": "WebBrowser",
    "offers": {
      "@type": "Offer",
      "price": "0.00",
      "priceCurrency": "USD"
    }
  };

  const faqs = [
    {
      question: "How do I convert a bank statement PDF to Excel?",
      answer: "Simply drag and drop your PDF bank statement into the converter dropzone above. Once the transaction list is extracted and displayed in the preview grid, choose 'Excel (.xlsx)' from the download options dropdown and download the clean Excel spreadsheet."
    },
    {
      question: "Are scanned bank statement PDFs supported?",
      answer: "Try selecting a transaction in your PDF. If the page is an image, download a text-based statement from your bank or run OCR first. Check the resulting amounts and dates against the original."
    },
    {
      question: "Is my financial ledger data safe?",
      answer: "Yes. None of your bank statements are sent to our servers. All PDF processing, parsing, and Excel file generation are executed using client-side JavaScript inside your web browser. This offline-first approach ensures bank statement privacy."
    }
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(({ question, answer }) => ({
      "@type": "Question", name: question,
      acceptedAnswer: { "@type": "Answer", text: answer }
    }))
  };

  return (
    <>
      <SeoHead 
        title="Bank Statement PDF to Excel Converter | Free XLSX Export"
        description="Convert a bank statement PDF to Excel for free. Preview transactions, exclude unwanted rows and download an XLSX workbook in your browser. No signup."
        canonical="https://www.bankstatementconverttool.com/pdf-to-excel-converter"
        jsonLd={[softwareSchema, faqSchema]}
      />

      {/* PREMIUM EXCEL HERO */}
      <header className="layout-standard-hero" style={{ background: 'linear-gradient(135deg, #0e6233 0%, #107c41 100%)' }}>
        <div className="container">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '100px', fontWeight: '600', fontSize: '0.85rem', marginBottom: '2rem', color: '#ffffff' }}>
            <FileSpreadsheet size={16} /> Native Excel (.xlsx) Export Support
          </div>
          <h1>Convert a Bank Statement PDF to <span>Excel</span></h1>
          <p>Choose a text-based PDF, review the transactions and download an Excel workbook. Your statement stays in your browser.</p>
        </div>
      </header>

      <section className="layout-tool-container">
        <div className="container">
          <ConverterTool defaultFormat="excel" />
        </div>
      </section>

      <div className="chase-content-container">
        <h2 className="chase-section-title">How to check your Excel export</h2>
        <p style={{ textAlign: 'center', marginBottom: '2rem' }}>Want to see the columns first? <Link to="/bank-statement-csv-template">Download a sample Excel workbook and try a running balance formula</Link>.</p>

        {/* COMPARISON AND VALUE PROPOSITION */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '5rem' }}>
          <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#0e6233', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={20} /> Check the first and last transactions
            </h3>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
              Compare the first and last transaction on each PDF page with the preview. Exclude repeated headers and opening balances from the transaction list. If dates or amounts appear in the wrong column, see the <Link to="/pdf-to-csv-troubleshooting">PDF extraction guide</Link>.
            </p>
          </div>

          <div style={{ background: '#f8fafc', padding: '2rem', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '1.25rem', color: '#0e6233', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CheckCircle size={20} /> Check the closing balance
            </h3>
            <p style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', margin: 0 }}>
              For a checking account starting at $1,200 with $450 in deposits and $175 in withdrawals, the closing balance should be $1,475. If your totals differ, look for missing rows or reversed signs. <Link to="/bank-statement-balance-check">Walk through a balance check</Link>.
            </p>
          </div>
        </div>

        {/* FAQ ACCORDION */}
        <div style={{ margin: '0 -2rem' }}>
          <FaqSection faqs={faqs} />
        </div>
      </div>

      {/* CTA SECTION */}
      <section className="cta-section">
        <div className="container">
          <h2>Ready to Convert Your PDF Statements to Excel?</h2>
          <p>Working with several months? See how to <Link to="/batch-bank-statement-converter">convert multiple bank statements together</Link>.</p>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
            <button className="btn btn-primary" onClick={() => document.getElementById('converter').scrollIntoView({ behavior: 'smooth' })}>
              Start Excel Conversion <Zap size={16} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
