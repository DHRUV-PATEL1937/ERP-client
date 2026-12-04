import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { money, date } from "../../lib/format";
import { useAuth } from "../../app/providers";
import { Button, Loading, ErrorState } from "../../components/ui";
import "./document-print.css";

export function DocumentSheet({ document: d, organization: org }) {
  const purchase = d.kind === "purchase", supplier = purchase || d.kind === "vendor-invoice";
  const identity = d.printIdentity?.name ? d.printIdentity : org;
  const contact = d.printContact?.name ? d.printContact : {name:d.contactName};
  const title = purchase ? "Purchase Order" : d.kind === "vendor-invoice" ? "Supplier Bill" : d.kind === "invoice" ? "Tax Invoice" : d.kind === "quote" ? "Quotation" : "Order Confirmation";
  const issuer = d.kind === "vendor-invoice" ? contact : identity;
  const totals = d.lines.map(l => Math.round((l.enteredQuantity??l.quantity) * (l.enteredPrice??l.price)));
  const knownTax = d.lines.every(l => l.taxRate === 0 || l.taxRate === 10);
  const gst = knownTax ? d.lines.reduce((sum,l,i) => sum + Math.round(totals[i] * l.taxRate / (100 + l.taxRate)),0) : null;
  const currency = d.currency || org.currency;
  return <article className="commercial-sheet" aria-label={title}>
    <header className="commercial-heading"><div><h1>{title}</h1><p className="commercial-number">{d.number}</p>{d.status === "draft" && <strong>DRAFT</strong>}</div><div className="commercial-identity"><strong>{issuer.legalName || issuer.name}</strong>{issuer.abn && <p>ABN: {issuer.abn}</p>}{issuer.address && <p>{issuer.address}</p>}{issuer.email && <p>{issuer.email}</p>}</div></header>
    <section className="commercial-meta"><div><h2>{purchase ? "SUPPLIER" : supplier ? "BILL TO" : "BILL TO"}</h2><strong>{supplier && !purchase ? identity.legalName || identity.name : contact.name}</strong>{supplier && !purchase ? identity.address && <p>{identity.address}</p> : contact.address && <p>{contact.address}</p>}{purchase && <p>Ordered by {identity.legalName || identity.name}</p>}</div><div><h2>{purchase ? "ORDER DATE" : "ISSUE DATE"}</h2><p>{date(d.date)}</p></div><div><h2>{purchase ? "EXPECTED RECEIPT" : "DUE DATE"}</h2><p>{date(purchase ? d.deliveryDate : d.dueDate)}</p></div></section>
    {d.source && <p className="commercial-source">Source document: {d.sourceNumber || d.source}</p>}
    <div className="commercial-table-wrap"><table className="commercial-table"><thead><tr><th>DESCRIPTION</th><th>QTY</th><th>UNIT</th><th>PRICE INCL. GST</th><th>GST</th><th>AMOUNT INCL. GST</th></tr></thead><tbody>{d.lines.map((l,i)=><tr key={i}><td>{l.name}</td><td>{l.enteredQuantity??l.quantity}</td><td>{l.salesUnit||l.unit}</td><td>{money(l.enteredPrice??l.price,org,currency)}</td><td>{l.taxRate === 0 || l.taxRate === 10 ? money(Math.round(totals[i]*l.taxRate/(100+l.taxRate)),org,currency) : "Not recorded"}</td><td>{money(totals[i],org,currency)}</td></tr>)}</tbody><tfoot><tr><th colSpan={5}>Subtotal</th><td>{money(d.total,org,currency)}</td></tr><tr><th colSpan={5}>GST included in the total</th><td>{gst === null ? "Not recorded" : money(gst,org,currency)}</td></tr><tr className="commercial-grand-total"><th colSpan={5}>Total ({currency})</th><td>{money(d.total,org,currency)}</td></tr>{d.kind === "vendor-invoice" && <tr><th colSpan={5}>Outstanding</th><td>{money(d.total-d.paid,org,currency)}</td></tr>}</tfoot></table></div>
    <p className="commercial-tax-note">{gst === null ? "Tax treatment was not recorded on this historical document. No tax amount has been inferred." : gst === 0 ? "All recorded lines are GST-free. No GST has been charged." : "GST is contained in the prices shown, not added on top."}</p>
    {d.kind === "vendor-invoice" && <p className="commercial-tax-note">Internal record of goods received from the supplier. This does not replace the supplier’s original tax invoice.</p>}
    {d.notes && <section className="commercial-terms"><h2>NOTES</h2><p>{d.notes}</p></section>}
    {identity.documentTerms && <section className="commercial-terms"><h2>TERMS & CONDITIONS</h2><p>{identity.documentTerms}</p></section>}
    <div className="commercial-footer">{d.number} · {date(d.date)}{d.dueDate && ` · due ${date(d.dueDate)}`}</div>
  </article>;
}

export default function DocumentPrintPage() {
  const {id}=useParams(), {session}=useAuth();
  const {data,isPending,error,refetch}=useQuery({queryKey:["document",id],queryFn:()=>api(`/documents/${id}`)});
  if(isPending)return <Loading/>;
  if(error)return <ErrorState error={error} retry={refetch}/>;
  return <div className="commercial-print-page"><div className="commercial-print-tools"><Link className="button secondary" to={`/documents/${id}`}>← Back to record</Link><p>Preview the saved document. Use Print to save a PDF.</p><Button onClick={()=>window.print()}>Print / Save PDF</Button></div><DocumentSheet document={data.data} organization={session.organization}/></div>;
}
