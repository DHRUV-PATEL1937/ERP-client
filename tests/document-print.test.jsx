import React from "react";
import {render,screen,cleanup} from "@testing-library/react";
import {afterEach,describe,it,expect} from "vitest";
import {DocumentSheet} from "../src/features/orders/DocumentPrintPage";
afterEach(cleanup);
const org={name:"Our Farm",currency:"AUD",locale:"en-AU"};
const document={number:"PO-TEST",kind:"purchase",date:"2026-12-03",contactName:"Supplier",status:"confirmed",currency:"AUD",total:2200,paid:0,lines:[{name:"Produce",quantity:2,unit:"kg",price:1100,taxRate:10}]};
describe("commercial print documents",()=>{
  it("prints a purchase order with GST extracted rather than added",()=>{
    render(<DocumentSheet document={document} organization={org}/>);
    expect(screen.getByRole("heading",{name:"Purchase Order"})).toBeTruthy();
    expect(screen.getAllByText("$22.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("$2.00").length).toBeGreaterThan(0);
    expect(screen.getByText("GST is contained in the prices shown, not added on top.")).toBeTruthy();
  });
  it("marks legacy tax as unrecorded without inventing GST-free status",()=>{
    render(<DocumentSheet document={{...document,lines:[{...document.lines[0],taxRate:undefined}]}} organization={org}/>);
    expect(screen.getAllByText("Not recorded").length).toBe(2);
    expect(screen.queryByText("All recorded lines are GST-free. No GST has been charged.")).toBeNull();
  });
  it("uses the supplier as issuer and saved identity as buyer on supplier bills",()=>{
    render(<DocumentSheet document={{...document,kind:"vendor-invoice",source:"id",sourceNumber:"PO-ORIGIN",printIdentity:{name:"Saved buyer"},printContact:{name:"Saved supplier"}}} organization={org}/>);
    expect(screen.getByRole("heading",{name:"Supplier Bill"})).toBeTruthy();
    expect(screen.getByText("Saved buyer")).toBeTruthy();
    expect(screen.getByText("Saved supplier")).toBeTruthy();
    expect(screen.getByText("Source document: PO-ORIGIN")).toBeTruthy();
    expect(screen.queryByText("Our Farm")).toBeNull();
  });
});
