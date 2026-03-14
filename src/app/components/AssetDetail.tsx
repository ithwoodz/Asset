import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import {
  ArrowLeft,
  Edit,
  Trash2,
  QrCode,
  Calendar,
  DollarSign,
  User,
  Package,
  Globe,
  FileText,
  Download,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { AssetRow } from "../../lib/supabase";

type AssignmentHistoryItem = { user: string; assignedAt: string; returnedAt: string | null; status: string };
type RelatedTicket = { id: string; title: string; status: string; createdAt: string };

export function AssetDetail() {
  const { id } = useParams();
  const [asset, setAsset] = useState<AssetRow | null>(null);
  const [assignmentHistory, setAssignmentHistory] = useState<AssignmentHistoryItem[]>([]);
  const [relatedTickets, setRelatedTickets] = useState<RelatedTicket[]>([]);
  const [assignedUser, setAssignedUser] = useState<{ name: string; email: string; department: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    async function fetchData() {
      try {
        const { data: assetData, error: assetErr } = await supabase.from("assets").select("*").eq("id", id).single();
        if (assetErr) throw assetErr;
        setAsset(assetData);

        if (assetData?.assigned_to_user_id) {
          const { data: profileData } = await supabase.from("profiles").select("name, email, department").eq("id", assetData.assigned_to_user_id).single();
          if (profileData) setAssignedUser({ name: profileData.name, email: profileData.email, department: profileData.department });
        } else if (assetData?.assigned_to) {
          setAssignedUser({ name: assetData.assigned_to, email: "", department: "" });
        }

        const { data: assignData } = await supabase.from("asset_assignments").select("user_name, assigned_at, returned_at, status").eq("asset_id", id).order("assigned_at", { ascending: false });
        setAssignmentHistory((assignData || []).map((a: { user_name: string; assigned_at: string; returned_at: string | null; status: string }) => ({
          user: a.user_name,
          assignedAt: a.assigned_at?.slice(0, 10) || "",
          returnedAt: a.returned_at?.slice(0, 10) || null,
          status: a.status,
        })));

        const { data: ticketsData } = await supabase.from("tickets").select("id, title, status, created_at").eq("asset_id", id).order("created_at", { ascending: false });
        setRelatedTickets((ticketsData || []).map((t: { id: string; title: string; status: string; created_at: string }) => ({
          id: t.id,
          title: t.title,
          status: t.status === "CLOSED" ? "완료" : t.status === "IN_PROGRESS" ? "진행중" : "열림",
          createdAt: t.created_at?.slice(0, 10) || "",
        })));
      } catch (e) {
        setError(e instanceof Error ? e.message : "자산 정보를 불러올 수 없습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">자산 정보를 불러오는 중...</p>
      </div>
    );
  }
  if (error || !asset) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
        {error || "자산을 찾을 수 없습니다."}
      </div>
    );
  }

  const TypeIcon = asset.type === "DIGITAL" ? Globe : Package;
  const purchaseCost = asset.purchase_cost ?? 0;
  const depreciationMethod = "정액법";
  const usefulLife = 4;
  const currentValue = Math.round(purchaseCost * 0.75);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          to="/assets"
          className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{asset.name}</h1>
          <p className="text-gray-500 mt-1">{asset.category}</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            QR 코드
          </button>
          <button className="px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors flex items-center gap-2">
            <Edit className="w-5 h-5" />
            수정
          </button>
          <button className="px-4 py-2.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2">
            <Trash2 className="w-5 h-5" />
            삭제
          </button>
        </div>
      </div>

      {/* Main Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              기본 정보
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TypeIcon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">유형</p>
                  <p className="font-medium text-gray-900">
                    {asset.type === "PHYSICAL" ? "물리적 자산" : "디지털 자산"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">상태</p>
                  <p className="font-medium text-gray-900">{asset.status}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">구매일</p>
                  <p className="font-medium text-gray-900">
                    {asset.purchase_date?.slice(0, 10) || "-"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">구매가</p>
                  <p className="font-medium text-gray-900">
                    ₩{purchaseCost.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-1">설명</p>
              <p className="text-gray-900">{asset.description || "-"}</p>
            </div>
          </div>

          {/* Depreciation Info */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              감가상각 정보
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">감가상각 방법</p>
                <p className="font-medium text-gray-900">
                  {depreciationMethod}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">내용연수</p>
                <p className="font-medium text-gray-900">{usefulLife}년</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">현재 가치</p>
                <p className="font-medium text-gray-900">
                  ₩{currentValue.toLocaleString()}
                </p>
              </div>
            </div>

            {/* Depreciation Progress Bar */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500">감가상각 진행률</span>
                <span className="text-sm font-medium text-gray-900">25%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full"
                  style={{ width: "25%" }}
                />
              </div>
            </div>
          </div>

          {/* Assignment History */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              할당 이력
            </h2>
            <div className="space-y-3">
              {assignmentHistory.map((history, index) => (
                <div
                  key={index}
                  className="flex items-center gap-4 p-4 rounded-lg border border-gray-200"
                >
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{history.user}</p>
                    <p className="text-sm text-gray-500">
                      {history.assignedAt}
                      {history.returnedAt && ` ~ ${history.returnedAt}`}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      history.returnedAt
                        ? "bg-gray-100 text-gray-700"
                        : "bg-green-100 text-green-700"
                    }`}
                  >
                    {history.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Related Tickets */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              관련 티켓
            </h2>
            <div className="space-y-3">
              {relatedTickets.map((ticket) => (
                <Link
                  key={ticket.id}
                  to={`/tickets/${ticket.id}`}
                  className="flex items-center justify-between p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <div>
                    <p className="font-medium text-gray-900">{ticket.title}</p>
                    <p className="text-sm text-gray-500">{ticket.createdAt}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      ticket.status === "완료"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {ticket.status}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Current Assignment & QR */}
        <div className="space-y-6">
          {/* Current Assignment */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              현재 할당
            </h2>
            <div className="text-center">
              {assignedUser ? (
                <>
                  <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl text-white">
                      {assignedUser.name[0]}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900">
                    {assignedUser.name}
                  </h3>
                  {assignedUser.email && <p className="text-sm text-gray-500">{assignedUser.email}</p>}
                  {assignedUser.department && <p className="text-sm text-gray-500 mt-1">{assignedUser.department}</p>}
                  <button className="mt-4 w-full px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors">
                    할당 변경
                  </button>
                </>
              ) : (
                <p className="text-gray-500">할당된 사용자가 없습니다.</p>
              )}
            </div>
          </div>

          {/* QR Code */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              QR 코드
            </h2>
            <div className="text-center">
              <div className="w-48 h-48 bg-gray-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <QrCode className="w-32 h-32 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 mb-4">{asset.qr_code || "-"}</p>
              <button className="w-full px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                <Download className="w-4 h-4" />
                라벨 다운로드
              </button>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              빠른 작업
            </h2>
            <div className="space-y-2">
              <button className="w-full px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-left">
                티켓 생성
              </button>
              <button className="w-full px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-left">
                자산 반납
              </button>
              <button className="w-full px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors text-left">
                유지보수 기록
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
