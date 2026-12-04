import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api";
import { money } from "../../lib/format";
import { useAuth } from "../../app/providers";
import PermissionGate from "../../app/PermissionGate";
import { Button, ErrorState, Field, Loading, PageHeader } from "../../components/ui";

export default function CustomerPricesPage(){
 const {id}=useParams(),{session}=useAuth(),client=useQueryClient();
 const [product,setProduct]=useState(""),[unit,setUnit]=useState(""),[price,setPrice]=useState(""),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const customers=useQuery({queryKey:["record","customers",id],queryFn:()=>api(`/records/customers/${id}`)});
 const products=useQuery({queryKey:["products","pricing"],queryFn:()=>api("/products?limit=100")});
 const agreements=useQuery({queryKey:["agreed-prices",id],queryFn:()=>api(`/agreed-prices?customer=${id}`)});
 const selected=useMemo(()=>products.data?.data.find(p=>p._id===product),[products.data,product]);
 const units=selected?.sellingUnits?.filter(u=>u.sellable!==false)||[];
 const save=useMutation({mutationFn:()=>api("/agreed-prices",{method:"POST",body:{customer:id,product,unit:unit||selected?.unit,price:Math.round(Number(price)*100)}}),onSuccess:async()=>{setPrice("");setNotice("Agreed price saved for future orders.");setError("");await client.invalidateQueries({queryKey:["agreed-prices",id]});}});
 return <><PageHeader eyebrow="CLIENT / PRICING" title={customers.data?.data?.record?.name||"Client agreed prices"} description="Set a permanent price by product and selling unit. Existing order and delivery prices remain unchanged."><Link className="button secondary" to={`/records/customers/${id}`}>Client record</Link></PageHeader>
 {customers.isPending||products.isPending||agreements.isPending?<Loading/>:customers.error?<ErrorState error={customers.error}/>:products.error?<ErrorState error={products.error}/>:agreements.error?<ErrorState error={agreements.error}/>:<>
  <PermissionGate><form className="panel record-sheet" onSubmit={e=>{e.preventDefault();save.mutate();}}><div className="form-grid"><Field label="Product"><select required value={product} onChange={e=>{setProduct(e.target.value);setUnit("");}}><option value="">Choose a product</option>{products.data.data.map(p=><option key={p._id} value={p._id}>{p.name} · {p.sku}</option>)}</select></Field><Field label="Selling unit"><select required value={unit||selected?.unit||""} onChange={e=>setUnit(e.target.value)}><option value={selected?.unit}>{selected?.unit||"Choose product first"} (base)</option>{units.filter(u=>u.code!==selected?.unit).map(u=><option key={u.code} value={u.code}>{u.label} · {u.factor} {selected?.unit}</option>)}</select></Field><Field label="Agreed price"><input required type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></Field></div><Button disabled={!product||save.isPending}>{save.isPending?"Saving…":"Save agreed price"}</Button>{error&&<p role="alert" className="error-text">{error}</p>}{save.error&&<p role="alert" className="error-text">{save.error.message}</p>}{notice&&<p role="status">{notice}</p>}</form></PermissionGate>
  <section className="panel list-panel"><div className="panel-head"><h2>Current agreed prices</h2><span>{agreements.data.data.length} items</span></div>{agreements.data.data.length?<div className="table-wrap"><table><thead><tr><th>PRODUCT</th><th>UNIT</th><th>AGREED PRICE</th><th>LAST UPDATED</th></tr></thead><tbody>{agreements.data.data.map(row=>{const p=products.data.data.find(x=>x._id===row.product);return <tr key={row._id}><td>{p?.name||"Archived product"}</td><td>{row.unit}</td><td>{money(row.price,session.organization)}</td><td>{row.updatedAt?new Date(row.updatedAt).toLocaleDateString():"—"}</td></tr>;})}</tbody></table></div>:<p className="muted">No agreed prices recorded for this client.</p>}</section>
 </>}
 </>;
}
