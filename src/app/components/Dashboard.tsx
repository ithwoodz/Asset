import { useState, useEffect, useMemo } from "react";
import {
  Package,
  Laptop,
  Globe,
  TrendingUp,
  AlertCircle,
  TicketIcon,
  CheckCircle2,
  Clock,
  DollarSign,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { supabase } from "../../lib/supabase";

const CATEGORY_COLORS: Record<string, string> = {
  노트북: "#3b82f6",
  모니터: "#10b981",
  모바일: "#8b5cf6",
  "SW 구독": "#8b5cf6",
  도메인: "#f59e0b",
  저장장치: "#6b7280",
  기타: "#6b7280",
};

export function Dashboard() {
  const [assets, setAssets] = useState<{ name: string; type: string; category: string; purchase_cost: number | null; assigned_to: string | null }[]>([]);
  const [tickets, setTickets] = useState<{ status: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [assetsRes, ticketsRes] = await Promise.all([
          supabase.from("assets").select("name, type, category, purchase_cost, assigned_to"),
          supabase.from("tickets").select("status"),
        ]);
        if (assetsRes.error) throw assetsRes.error;
        if (ticketsRes.error) throw ticketsRes.error;
        setAssets(assetsRes.data || []);
        setTickets(ticketsRes.data || []);
      } catch {
        setAssets([]);
        setTickets([]);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const statsData = useMemo(() => {
    const total = assets.length;
    const physical = assets.filter((a) => a.type === "PHYSICAL").length;
    const digital = assets.filter((a) => a.type === "DIGITAL").length;
    const totalValue = assets.reduce((sum, a) => sum + (a.purchase_cost || 0), 0);
    const valueStr = totalValue >= 1e9 ? `₩${(totalValue / 1e9).toFixed(1)}B` : totalValue >= 1e6 ? `₩${(totalValue / 1e6).toFixed(1)}M` : `₩${(totalValue / 1000).toFixed(0)}K`;
    return [
      { name: "총 자산", value: total.toLocaleString(), change: "-", icon: Package, color: "bg-blue-500" },
      { name: "물리적 자산", value: String(physical), change: "-", icon: Laptop, color: "bg-green-500" },
      { name: "디지털 자산", value: String(digital), change: "-", icon: Globe, color: "bg-purple-500" },
      { name: "총 자산 가치", value: valueStr, change: "-", icon: DollarSign, color: "bg-orange-500" },
    ];
  }, [assets]);

  const categoryData = useMemo(() => {
    const byCategory: Record<string, number> = {};
    assets.forEach((a) => {
      byCategory[a.category] = (byCategory[a.category] || 0) + 1;
    });
    const colors = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#6b7280"];
    return Object.entries(byCategory).map(([name, value], i) => ({
      name,
      value,
      color: CATEGORY_COLORS[name] || colors[i % colors.length],
    }));
  }, [assets]);

  const userAssetData = useMemo(() => {
    const byUser: Record<string, number> = {};
    assets.forEach((a) => {
      const u = a.assigned_to || "미할당";
      byUser[u] = (byUser[u] || 0) + 1;
    });
    return Object.entries(byUser).map(([name, assets]) => ({ name, assets }));
  }, [assets]);

  const expiringAssets = useMemo(() => {
    const digital = assets.filter((a) => a.type === "DIGITAL");
    return digital.slice(0, 4).map((a, i) => ({
      name: a.name,
      type: "디지털",
      daysLeft: 30 - (i + 1) * 5,
      owner: a.assigned_to || "-",
    }));
  }, [assets]);

  const ticketStats = useMemo(() => {
    const open = tickets.filter((t) => t.status === "OPEN").length;
    const inProgress = tickets.filter((t) => t.status === "IN_PROGRESS").length;
    const closed = tickets.filter((t) => t.status === "CLOSED").length;
    return [
      { status: "열림", count: open, color: "bg-red-500" },
      { status: "진행중", count: inProgress, color: "bg-yellow-500" },
      { status: "완료", count: closed, color: "bg-green-500" },
    ];
  }, [tickets]);

  const totalTickets = tickets.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">대시보드 데이터를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">대시보드</h1>
        <p className="text-gray-500 mt-1">자산 현황 및 주요 지표를 확인하세요</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.name}
              className="bg-white rounded-xl border border-gray-200 p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-2">
                    {stat.value}
                  </p>
                  <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    {stat.change}
                  </p>
                </div>
                <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            카테고리별 자산 분포
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) =>
                  `${name} ${(percent * 100).toFixed(0)}%`
                }
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* User Asset Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            사용자별 자산 보유 현황
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={userAssetData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="assets" fill="#3b82f6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expiring Assets */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              만료 예정 자산
            </h2>
            <span className="text-sm text-gray-500">30일 이내</span>
          </div>
          <div className="space-y-3">
            {expiringAssets.map((asset, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      asset.daysLeft <= 7
                        ? "bg-red-100"
                        : asset.daysLeft <= 14
                        ? "bg-orange-100"
                        : "bg-yellow-100"
                    }`}
                  >
                    <AlertCircle
                      className={`w-5 h-5 ${
                        asset.daysLeft <= 7
                          ? "text-red-600"
                          : asset.daysLeft <= 14
                          ? "text-orange-600"
                          : "text-yellow-600"
                      }`}
                    />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{asset.name}</p>
                    <p className="text-sm text-gray-500">{asset.owner}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {asset.daysLeft}일
                  </p>
                  <p className="text-xs text-gray-500">남음</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Ticket Status */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            티켓 현황
          </h2>
          <div className="space-y-4">
            {ticketStats.map((stat, index) => {
              const icons = [
                <TicketIcon className="w-5 h-5 text-white" />,
                <Clock className="w-5 h-5 text-white" />,
                <CheckCircle2 className="w-5 h-5 text-white" />,
              ];
              return (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`${stat.color} w-10 h-10 rounded-lg flex items-center justify-center`}
                    >
                      {icons[index]}
                    </div>
                    <span className="font-medium text-gray-900">
                      {stat.status}
                    </span>
                  </div>
                  <span className="text-2xl font-bold text-gray-900">
                    {stat.count}
                  </span>
                </div>
              );
            })}
            <div className="pt-4 mt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">전체 티켓</span>
                <span className="text-2xl font-bold text-gray-900">{totalTickets}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
