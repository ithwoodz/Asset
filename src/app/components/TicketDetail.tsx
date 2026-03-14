import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  Clock,
  Package,
  MessageSquare,
  Send,
  CheckCircle2,
  TicketIcon,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { TicketRow, TicketActivityRow } from "../../lib/supabase";

export function TicketDetail() {
  const { id } = useParams();
  const [newComment, setNewComment] = useState("");
  const [ticket, setTicket] = useState<TicketRow | null>(null);
  const [activities, setActivities] = useState<TicketActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function fetchData() {
      try {
        const { data: ticketData, error: ticketErr } = await supabase.from("tickets").select("*").eq("id", id).single();
        if (ticketErr) throw ticketErr;
        setTicket(ticketData);

        const { data: activitiesData } = await supabase.from("ticket_activities").select("*").eq("ticket_id", id).order("created_at", { ascending: true });
        setActivities(activitiesData || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "티켓 정보를 불러올 수 없습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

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

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    console.log("New comment:", newComment);
    setNewComment("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">티켓 정보를 불러오는 중...</p>
      </div>
    );
  }
  if (error || !ticket) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
        {error || "티켓을 찾을 수 없습니다."}
      </div>
    );
  }

  const formatDate = (d: string) => d?.replace("T", " ").slice(0, 16) || "";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/tickets"
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-gray-900">{ticket.title}</h1>
          </div>
          <div className="flex items-center gap-2">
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
              우선순위: {ticket.priority}
            </span>
            <span className="text-sm text-gray-500">#{ticket.id.slice(0, 8)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">
              티켓 설명
            </h2>
            <p className="text-gray-700 leading-relaxed">{ticket.description || "-"}</p>
          </div>

          {/* Activity Timeline */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">활동</h2>
            <div className="space-y-4">
              {activities.map((activity, index) => (
                <div key={activity.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        activity.type === "comment"
                          ? "bg-blue-100"
                          : "bg-gray-100"
                      }`}
                    >
                      {activity.type === "comment" ? (
                        <MessageSquare className="w-5 h-5 text-blue-600" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    {index < activities.length - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 mt-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">
                        {activity.user_name}
                      </span>
                      <span className="text-sm text-gray-500">
                        {formatDate(activity.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-700">{activity.content || ""}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comment Form */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              댓글 추가
            </h2>
            <form onSubmit={handleSubmitComment}>
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="댓글을 입력하세요..."
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="flex justify-end mt-4">
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-6 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  댓글 작성
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              상태 변경
            </h2>
            <div className="space-y-2">
              <button className="w-full px-4 py-2.5 rounded-lg bg-yellow-600 text-white hover:bg-yellow-700 transition-colors">
                진행중으로 변경
              </button>
              <button className="w-full px-4 py-2.5 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors">
                완료로 변경
              </button>
              <button className="w-full px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                재오픈
              </button>
            </div>
          </div>

          {/* Ticket Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              티켓 정보
            </h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">요청자</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-sm text-white">
                      {ticket.requester[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">
                      {ticket.requester}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">담당자</p>
                <div className="flex items-center gap-2">
                  {ticket.assignee ? (
                    <>
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
                        <span className="text-sm text-white">{ticket.assignee[0]}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{ticket.assignee}</p>
                      </div>
                      <button className="mt-2 text-sm text-blue-600 hover:text-blue-700">
                        담당자 변경
                      </button>
                    </>
                  ) : (
                    <p className="text-gray-500">미지정</p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <Clock className="w-4 h-4" />
                  <span>생성: {formatDate(ticket.created_at)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4" />
                  <span>수정: {formatDate(ticket.updated_at)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Related Asset */}
          {ticket.asset_name && ticket.asset_id && (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                관련 자산
              </h2>
              <Link
                to={`/assets/${ticket.asset_id}`}
                className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">
                    {ticket.asset_name}
                  </p>
                  <p className="text-sm text-gray-500">자산 상세 보기 →</p>
                </div>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
