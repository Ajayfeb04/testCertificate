import { TicketTable } from "@/components/tickets/ticket-table";
import { requirePageSession } from "@/lib/auth";
import { queryUserTickets } from "@/lib/tickets";

export const metadata = {
  title: "Support Tickets",
};

export default async function TicketsPage() {
  const user = await requirePageSession();
  const initialData = await queryUserTickets(user.id, {
    search: "",
    status: "ALL",
    priority: "ALL",
    sentiment: "ALL",
    sortBy: "createdAt",
    sortOrder: "desc",
    page: 1,
    pageSize: 8,
  });

  return <TicketTable initialData={initialData} />;
}
