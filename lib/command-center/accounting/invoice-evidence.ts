export type Billing = { month: string; count: number; cents: number };
export function closedMonth(today: string) {
  const end = today.slice(0, 7) + "-01";
  const last = new Date(Date.parse(end) - 86400000).toISOString().slice(0, 10);
  return { start: last.slice(0, 7) + "-01", last };
}
// Only one complete page of the prior calendar month. Never infer subscriptions or cash.
export function aggregateInvoices(
  connection: any,
  today: string,
): Billing | null {
  const { start, last } = closedMonth(today);
  const rows = connection?.edges;
  if (
    !Array.isArray(rows) ||
    connection.pageInfo?.totalPages !== 1 ||
    connection.pageInfo?.currentPage !== 1 ||
    !rows.length ||
    rows.length > 100 ||
    rows.length !== connection.pageInfo.totalCount
  )
    return null;
  const seen = new Set();
  let cents = 0,
    count = 0;
  for (const edge of rows) {
    const x = edge?.node;
    if (
      !x?.id ||
      seen.has(x.id) ||
      typeof x.invoiceDate !== "string" ||
      !/^\d{4}-\d\d-\d\d$/.test(x.invoiceDate) ||
      x.invoiceDate < start ||
      x.invoiceDate > last
    )
      return null;
    seen.add(x.id);
    if (["DRAFT", "VOID", "CANCELLED"].includes(x.status)) continue;
    if (
      !["SENT", "VIEWED", "PAID", "PARTIAL", "OVERDUE", "UNPAID"].includes(
        x.status,
      ) ||
      x.total?.currency?.code !== "CAD" ||
      !/^\d+(\.\d{1,2})?$/.test(String(x.total.value))
    )
      return null;
    cents += Math.round(Number(x.total.value) * 100);
    if (!Number.isSafeInteger(cents)) return null;
    count++;
  }
  return count ? { month: start.slice(0, 7), count, cents } : null;
}
