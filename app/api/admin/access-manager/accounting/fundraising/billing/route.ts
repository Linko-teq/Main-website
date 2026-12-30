import {
  requireAccountingOwner,
  accountingHeaders as headers,
} from "@/lib/command-center/accounting/server";
import { commandCenterError } from "@/lib/command-center/server";
import { localDay } from "@/lib/command-center/accounting/fundraising";
import {
  waveRequest,
  LINKOTEQ_WAVE_BUSINESS_ID as id,
} from "@/lib/command-center/accounting/wave";
import {
  aggregateInvoices,
  closedMonth,
} from "@/lib/command-center/accounting/invoice-evidence";
export const dynamic = "force-dynamic";
export async function GET(req: Request) {
  try {
    await requireAccountingOwner(req.headers.get("authorization"));
    const today = localDay(new Date());
    const data = await waveRequest(
      `query InvestorBilling($id:ID!, $start:Date!, $last:Date!) {
 business(id:$id){id name invoices(page:1,pageSize:100,invoiceDateStart:$start,invoiceDateEnd:$last){
 pageInfo{currentPage totalPages totalCount}
 edges{node{id invoiceDate status total{value currency{code}}}}
 }}
 }`,
      { id, ...closedMonth(today) },
    );
    const b = data.business;
    if (b?.id !== id || b.name !== "Linkoteq")
      throw Error("wave_business_mismatch");
    return Response.json(
      { billing: aggregateInvoices(b.invoices, today) },
      { headers },
    );
  } catch (e) {
    return Response.json(
      { billing: null },
      { headers, status: commandCenterError(e).status },
    );
  }
}
