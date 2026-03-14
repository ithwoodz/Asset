import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Plus,
  Search,
  TicketIcon,
  Clock,
  CheckCircle2,
  User,
  Package,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { TicketRow } from "../../lib/supabase";

type Ticket = {
  id: string;
  title: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  priority: string;
  assetName: string | null;
  requester: string;
  assignee: string | null;
  createdAt: string;
  updatedAt: string;
};

function mapRowToTicket(row: TicketRow): Ticket {
  return {
    id: row.id,
    title: row.title,
    description: row.description || "",
    status: row.status,
    priority: row.priority,
    assetName: row.asset_name,
    requester: row.requester,
    assignee: row.assignee,
    createdAt: row.created_at?.slice(0, 10) || "",
    updatedAt: row.updated_at?.slice(0, 10) || "",
  };
}

export function TicketList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "ALL" | "OPEN" | "IN_PROGRESS" | "CLOSED"
  >("ALL");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTickets() {
      try {
        const { data, error: e } = await supabase.from("tickets").select("*").order("updated_at", { ascending: false });
        if (e) throw e;
        setTickets((data || []).map(mapRowToTicket));
      } catch (e) {
        setError(e instanceof Error ? e.message : "티켓을 불러올 수 없습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchTickets();
  }, []);

  const filteredTickets = tickets.filter((ticket) => {
    const matchesSearch =
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.requester.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === "ALL" || ticket.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "OPEN":
        return <TicketIcon className="w-5 h-5 text-red-600" />;
      case "IN_PROGRESS":
        return <Clock className="w-5 h-5 text-yellow-600" />;
      case "CLOSED":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      default:
        return <TicketIcon className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "OPEN":
        return "bg-red-100 text-red-700";
      case "IN_PROGRESS":
        return "bg-yellow-100 text-yellow-700";
      case "CLOSED":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "높음":
        return "bg-red-100 text-red-700";
      case "중간":
        return "bg-yellow-100 text-yellow-700";
      case "낮음":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "OPEN":
        return "열림";
      case "IN_PROGRESS":
        return "진행중";
      case "CLOSED":
        return "완료";
      default:
        return status;
    }
  };

  const statusCounts = {
    ALL: tickets.length,
    OPEN: tickets.filter((t) => t.status === "OPEN").length,
    IN_PROGRESS: tickets.filter((t) => t.status === "IN_PROGRESS").length,
    CLOSED: tickets.filter((t) => t.status === "CLOSED").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">티켓 목록을 불러오는 중...</p>
      </div>
    );
  }
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">티켓 관리</h1>
          <p className="text-gray-500 mt-1">
            {filteredTickets.length}개의 티켓
          </p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 justify-center">
          <Plus className="w-5 h-5" />
          티켓 생성
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => setFilterStatus("ALL")}
          className={`p-4 rounded-xl border transition-all ${
            filterStatus === "ALL"
              ? "bg-blue-50 border-blue-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">전체 티켓</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {statusCounts.ALL}
          </p>
        </button>
        <button
          onClick={() => setFilterStatus("OPEN")}
          className={`p-4 rounded-xl border transition-all ${
            filterStatus === "OPEN"
              ? "bg-red-50 border-red-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">열림</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {statusCounts.OPEN}
          </p>
        </button>
        <button
          onClick={() => setFilterStatus("IN_PROGRESS")}
          className={`p-4 rounded-xl border transition-all ${
            filterStatus === "IN_PROGRESS"
              ? "bg-yellow-50 border-yellow-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">진행중</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">
            {statusCounts.IN_PROGRESS}
          </p>
        </button>
        <button
          onClick={() => setFilterStatus("CLOSED")}
          className={`p-4 rounded-xl border transition-all ${
            filterStatus === "CLOSED"
              ? "bg-green-50 border-green-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">완료</p>
          <p className="text-2xl font-bold text-green-600 mt-1">
            {statusCounts.CLOSED}
          </p>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="티켓 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Ticket List */}
      <div className="space-y-4">
        {filteredTickets.map((ticket) => (
          <Link
            key={ticket.id}
            to={`/tickets/${ticket.id}`}
            className="block bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                {/* Status Icon */}
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    ticket.status === "OPEN"
                      ? "bg-red-100"
                      : ticket.status === "IN_PROGRESS"
                      ? "bg-yellow-100"
                      : "bg-green-100"
                  }`}
                >
                  {getStatusIcon(ticket.status)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900 flex-1">
                      {ticket.title}
                    </h3>
                    <div className="flex gap-2 flex-shrink-0">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          ticket.status
                        )}`}
                      >
                        {getStatusText(ticket.status)}
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mb-3">
                    {ticket.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                    {ticket.assetName && (
                      <div className="flex items-center gap-1.5">
                        <Package className="w-4 h-4" />
                        <span>{ticket.assetName}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <User className="w-4 h-4" />
                      <span>요청자: {ticket.requester}</span>
                    </div>
                    {ticket.assignee && (
                      <div className="flex items-center gap-1.5">
                        <User className="w-4 h-4" />
                        <span>담당자: {ticket.assignee}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      <span>{ticket.updatedAt}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
