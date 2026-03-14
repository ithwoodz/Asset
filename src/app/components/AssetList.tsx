import { useState, useEffect } from "react";
import { Link } from "react-router";
import {
  Plus,
  Search,
  Download,
  Laptop,
  Globe,
  MoreVertical,
  QrCode,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { AssetRow } from "../../lib/supabase";

type Asset = {
  id: string;
  name: string;
  category: string;
  type: "PHYSICAL" | "DIGITAL";
  status: string;
  assignedTo: string | null;
  purchaseDate: string;
  purchaseCost: number;
  qrCode: string;
};

function mapRowToAsset(row: AssetRow): Asset {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    type: row.type,
    status: row.status,
    assignedTo: row.assigned_to,
    purchaseDate: row.purchase_date || "",
    purchaseCost: row.purchase_cost ?? 0,
    qrCode: row.qr_code || "",
  };
}

export function AssetList() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"ALL" | "PHYSICAL" | "DIGITAL">("ALL");
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAssets() {
      try {
        const { data, error: e } = await supabase.from("assets").select("*").order("created_at", { ascending: false });
        if (e) throw e;
        setAssets((data || []).map(mapRowToAsset));
      } catch (e) {
        setError(e instanceof Error ? e.message : "자산을 불러올 수 없습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchAssets();
  }, []);

  const filteredAssets = assets.filter((asset) => {
    const matchesSearch =
      asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.assignedTo && asset.assignedTo.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = filterType === "ALL" || asset.type === filterType;

    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: string) => {
    if (type === "DIGITAL") return Globe;
    return Laptop;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "할당됨":
      case "활성":
        return "bg-green-100 text-green-700";
      case "사용 가능":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">자산 목록을 불러오는 중...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">자산 관리</h1>
          <p className="text-gray-500 mt-1">
            {filteredAssets.length}개의 자산
          </p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 justify-center">
          <Plus className="w-5 h-5" />
          자산 추가
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="자산 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Type Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType("ALL")}
              className={`px-4 py-2.5 rounded-lg font-medium transition-colors ${
                filterType === "ALL"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              전체
            </button>
            <button
              onClick={() => setFilterType("PHYSICAL")}
              className={`px-4 py-2.5 rounded-lg font-medium transition-colors ${
                filterType === "PHYSICAL"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              물리적
            </button>
            <button
              onClick={() => setFilterType("DIGITAL")}
              className={`px-4 py-2.5 rounded-lg font-medium transition-colors ${
                filterType === "DIGITAL"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              디지털
            </button>
          </div>

          {/* Export */}
          <button className="px-4 py-2.5 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors flex items-center gap-2 justify-center">
            <Download className="w-5 h-5" />
            내보내기
          </button>
        </div>
      </div>

      {/* Asset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAssets.map((asset) => {
          const TypeIcon = getTypeIcon(asset.type);
          return (
            <Link
              key={asset.id}
              to={`/assets/${asset.id}`}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <TypeIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex gap-1">
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <QrCode className="w-4 h-4 text-gray-500" />
                  </button>
                  <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                    <MoreVertical className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              <h3 className="font-semibold text-gray-900 mb-1">{asset.name}</h3>
              <p className="text-sm text-gray-500 mb-3">{asset.category}</p>

              <div className="flex items-center justify-between mb-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(asset.status)}`}>
                  {asset.status}
                </span>
                <span className="text-xs text-gray-500">{asset.qrCode}</span>
              </div>

              {asset.assignedTo && (
                <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                  <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="text-xs text-gray-600">
                      {asset.assignedTo[0]}
                    </span>
                  </div>
                  <span className="text-sm text-gray-600">{asset.assignedTo}</span>
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-gray-200 flex items-center justify-between">
                <span className="text-xs text-gray-500">구매일</span>
                <span className="text-sm font-medium text-gray-900">
                  {asset.purchaseDate}
                </span>
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-gray-500">구매가</span>
                <span className="text-sm font-medium text-gray-900">
                  ₩{asset.purchaseCost.toLocaleString()}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
