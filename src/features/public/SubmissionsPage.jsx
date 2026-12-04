import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Empty, ErrorState, Loading, PageHeader } from "../../components/ui";
import { api } from "../../lib/api";

const kinds = { trade: "Account application", contact: "Enquiry", newsletter: "Newsletter signup" };
const fields = {
  businessName: "Business name",
  abn: "ABN",
  customerType: "Account type",
  name: "Name",
  contactName: "Contact name",
  email: "Email",
  phone: "Phone",
  address: "Delivery address",
  topic: "Topic",
  message: "Message",
};

export default function SubmissionsPage() {
  const queryClient = useQueryClient();
  const [issuedCodes,setIssuedCodes]=useState({});
  const [copiedId,setCopiedId]=useState("");
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["submissions"],
    queryFn: () => api("/submissions"),
  });
  const review = useMutation({
    mutationFn: id => api(`/submissions/${id}`, { method: "PATCH" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["submissions"] }),
  });
  const approve = useMutation({
    mutationFn: id => api(`/submissions/${id}/approve`, { method: "POST" }),
    onSuccess: (result,id) => { setIssuedCodes(current=>({...current,[id]:result.data.orderingCode})); queryClient.invalidateQueries({ queryKey: ["submissions"] }); },
  });
  async function copyCode(id,code){try{await navigator.clipboard.writeText(code);setCopiedId(id)}catch{setCopiedId("")}}

  return (
    <>
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Account applications & enquiries"
        description="Approve retailer and wholesaler applications to create customer access and issue a one-time ordering code."
      />
      {isPending && <Loading />}
      {error && <ErrorState error={error} retry={refetch} />}
      {data?.data.length === 0 && (
        <section className="panel">
          <Empty title="No applications or enquiries yet" text="New requests from the public site will appear here." />
        </section>
      )}
      <div className="submission-list">
        {data?.data.map(submission => (
          <article className="panel record-sheet submission-card" key={submission._id}>
            <header className="panel-head">
              <div>
                <h2>{submission.data.businessName || submission.data.name || submission.data.email}</h2>
                <p>{submission.kind === "trade" ? `${submission.data.customerType === "retailer" ? "Retailer" : "Wholesaler"} application` : kinds[submission.kind]} · {new Date(submission.createdAt).toLocaleString()}</p>
              </div>
              <Badge value={submission.status} />
            </header>
            <dl>
              {Object.entries(fields).filter(([key]) => submission.data[key]).map(([key, label]) => (
                <div key={key}>
                  <dt>{label}</dt>
                  <dd>{submission.data[key]}</dd>
                </div>
              ))}
            </dl>
            {submission.status === "new" && (
              <footer className="panel-action-row">
                {submission.kind === "trade" ? <Button disabled={approve.isPending} onClick={() => approve.mutate(submission._id)}>{approve.isPending&&approve.variables===submission._id?"Creating customer…":"Approve & create customer"}</Button> : <Button disabled={review.isPending} onClick={() => review.mutate(submission._id)}>{review.isPending&&review.variables===submission._id?"Marking reviewed…":"Mark reviewed"}</Button>}
                {((approve.isError&&approve.variables===submission._id)||(review.isError&&review.variables===submission._id))&&<p className="panel-feedback error-text" role="alert">{approve.isError&&approve.variables===submission._id?approve.error.message:review.error.message}</p>}
              </footer>
            )}
            {issuedCodes[submission._id]&&<aside className="submission-issued-code" role="status"><div><strong>Customer access is ready</strong><small>Share this one-time ordering code with the applicant. It is shown only now.</small></div><code>{issuedCodes[submission._id]}</code><Button className="secondary" onClick={()=>copyCode(submission._id,issuedCodes[submission._id])}>{copiedId===submission._id?"Copied":"Copy code"}</Button><small>They can sign in at /customer. Set tier prices and minimums in Admin → Retailer & wholesale pricing before they order.</small></aside>}
          </article>
        ))}
      </div>
    </>
  );
}
