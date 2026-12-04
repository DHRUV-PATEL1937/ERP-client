import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { money } from "../../lib/format";
import { useAuth, useToast } from "../../app/providers";
import { Button, Empty, ErrorState, Field, Loading, PageHeader } from "../../components/ui";
import PermissionGate from "../../app/PermissionGate";

const monday = () => { const d=new Date(); const offset=(d.getDay()+6)%7; d.setDate(d.getDate()-offset); return d.toISOString().slice(0,10); };

export function WeeklyBilling(){
  const [week,setWeek]=useState(monday()),[selected,setSelected]=useState([]),[error,setError]=useState("");
  const client=useQueryClient(),toast=useToast(),{session}=useAuth();
  const query=useQuery({queryKey:["billing-weekly",week],queryFn:()=>api(`/billing/weekly?week=${week}`)});
  const clients=query.data?.data.clients||[];
  const allSelected=clients.length>0&&selected.length===clients.length;
  async function create(){
    setError("");
    try{const result=await api("/billing/weekly",{method:"POST",key:crypto.randomUUID(),body:{week,...(selected.length&&selected.length!==clients.length?{customers:selected}:{})}});toast(`${result.data.length} weekly invoice draft${result.data.length===1?"":"s"} created`);setSelected([]);await client.invalidateQueries();}
    catch(e){setError(e.message);}
  }
  return <><PageHeader eyebrow="FINANCE" title="Bill the week" description="Review recorded delivery runs and create one draft invoice per client. Nothing is issued or sent automatically."><Field label="Delivery week"><input type="date" value={week} onChange={e=>{setWeek(e.target.value);setSelected([]);}}/></Field><PermissionGate><Button disabled={!selected.length&&!clients.length} onClick={create}>Create weekly drafts</Button></PermissionGate></PageHeader>
    {query.isPending?<Loading/>:query.error?<ErrorState error={query.error} retry={query.refetch}/>:!clients.length?<section className="panel record-sheet"><Empty title="No unbilled deliveries" text="Completed delivery runs for this week will appear here."/></section>:<section className="panel table-wrap"><table><thead><tr><th><input aria-label="Select all customers" type="checkbox" checked={allSelected} onChange={()=>setSelected(allSelected?[]:clients.map(c=>String(c.customer)))}/></th><th>CLIENT</th><th>DELIVERY RUNS</th><th>LINES</th><th>TOTAL</th></tr></thead><tbody>{clients.map(c=><tr key={c.customer}><td><input aria-label={`Select ${c.name}`} type="checkbox" checked={selected.includes(String(c.customer))} onChange={e=>setSelected(v=>e.target.checked?[...new Set([...v,String(c.customer)])]:v.filter(id=>id!==String(c.customer)))}/></td><td>{c.name}</td><td>{c.runs.length}</td><td>{c.lines}</td><td>{money(c.total,session.organization)}</td></tr>)}</tbody></table>{error&&<p role="alert" className="error-text">{error}</p>}</section>}
    {query.data?.data?.week&&<p className="muted">Local business week: {query.data.data.week} to {query.data.data.last}. Drafts can be reviewed before issuing.</p>}
  </>;
}

export function InvoiceAgeing(){
  const {session}=useAuth();
  const query=useQuery({queryKey:["invoice-ageing"],queryFn:()=>api("/invoice-ageing")});
  const total=useMemo(()=>query.data?.data.reduce((s,b)=>s+b.amount,0)||0,[query.data]);
  return <><PageHeader eyebrow="FINANCE" title="Invoice ageing" description="Outstanding issued invoices grouped by due date."><Link className="button secondary" to="/invoices/weekly">Bill a delivery week</Link></PageHeader>
    {query.isPending?<Loading/>:query.error?<ErrorState error={query.error} retry={query.refetch}/>:<section className="panel record-sheet"><div className="document-totals"><div><span>Total outstanding</span><strong>{money(total,session.organization)}</strong></div></div><div className="table-wrap"><table><thead><tr><th>AGE</th><th>OPEN INVOICES</th><th>OUTSTANDING</th></tr></thead><tbody>{query.data.data.map(row=><tr key={row.name}><td>{row.name}</td><td>{row.count}</td><td>{money(row.amount,session.organization)}</td></tr>)}</tbody></table></div></section>}
  </>;
}
