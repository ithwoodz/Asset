import { useState, useEffect } from "react";
import {
  Search,
  Mail,
  Edit,
  Trash2,
  Shield,
  User,
  Users,
  Package,
} from "lucide-react";
import { supabase } from "../../lib/supabase";
import type { ProfileRow } from "../../lib/supabase";

type UserWithCounts = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "MEMBER";
  department: string;
  assetCount: number;
  ticketCount: number;
  status: string;
  joinedAt: string;
};

export function UserManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState<"ALL" | "ADMIN" | "MANAGER" | "MEMBER">(
    "ALL"
  );
  const [users, setUsers] = useState<UserWithCounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const [profilesRes, assetsRes, ticketsRes] = await Promise.all([
          supabase.from("profiles").select("id, name, email, role, department, status, joined_at").order("joined_at", { ascending: false }),
          supabase.from("assets").select("assigned_to_user_id"),
          supabase.from("tickets").select("requester"),
        ]);
        if (profilesRes.error) throw profilesRes.error;
        const profileRows = (profilesRes.data || []) as ProfileRow[];
        const assets = assetsRes.data || [];
        const tickets = ticketsRes.data || [];
        const assetCountByUserId: Record<string, number> = {};
        const ticketCountByName: Record<string, number> = {};
        assets.forEach((a: { assigned_to_user_id: string | null }) => {
          if (a.assigned_to_user_id) {
            assetCountByUserId[a.assigned_to_user_id] = (assetCountByUserId[a.assigned_to_user_id] || 0) + 1;
          }
        });
        tickets.forEach((t: { requester: string }) => {
          ticketCountByName[t.requester] = (ticketCountByName[t.requester] || 0) + 1;
        });
        setUsers(
          profileRows.map((row) => ({
            id: row.id,
            name: row.name,
            email: row.email,
            role: row.role,
            department: row.department,
            assetCount: assetCountByUserId[row.id] || 0,
            ticketCount: ticketCountByName[row.name] || 0,
            status: row.status,
            joinedAt: row.joined_at?.slice(0, 10) || "",
          }))
        );
      } catch (e) {
        setError(e instanceof Error ? e.message : "사용자 목록을 불러올 수 없습니다.");
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.department.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = filterRole === "ALL" || user.role === filterRole;

    return matchesSearch && matchesRole;
  });

  const getRoleColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-700";
      case "MANAGER":
        return "bg-blue-100 text-blue-700";
      case "MEMBER":
        return "bg-gray-100 text-gray-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "관리자";
      case "MANAGER":
        return "매니저";
      case "MEMBER":
        return "멤버";
      default:
        return role;
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "ADMIN":
        return <Shield className="w-5 h-5 text-purple-600" />;
      case "MANAGER":
        return <Users className="w-5 h-5 text-blue-600" />;
      case "MEMBER":
        return <User className="w-5 h-5 text-gray-600" />;
      default:
        return <User className="w-5 h-5 text-gray-600" />;
    }
  };

  const roleCounts = {
    ALL: users.length,
    ADMIN: users.filter((u) => u.role === "ADMIN").length,
    MANAGER: users.filter((u) => u.role === "MANAGER").length,
    MEMBER: users.filter((u) => u.role === "MEMBER").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">사용자 목록을 불러오는 중...</p>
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
          <h1 className="text-3xl font-bold text-gray-900">사용자 관리</h1>
          <p className="text-gray-500 mt-1">{filteredUsers.length}명의 사용자</p>
        </div>
        <button className="bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 justify-center">
          <Mail className="w-5 h-5" />
          사용자 초대
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => setFilterRole("ALL")}
          className={`p-4 rounded-xl border transition-all ${
            filterRole === "ALL"
              ? "bg-blue-50 border-blue-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">전체</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {roleCounts.ALL}
          </p>
        </button>
        <button
          onClick={() => setFilterRole("ADMIN")}
          className={`p-4 rounded-xl border transition-all ${
            filterRole === "ADMIN"
              ? "bg-purple-50 border-purple-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">관리자</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">
            {roleCounts.ADMIN}
          </p>
        </button>
        <button
          onClick={() => setFilterRole("MANAGER")}
          className={`p-4 rounded-xl border transition-all ${
            filterRole === "MANAGER"
              ? "bg-blue-50 border-blue-200"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">매니저</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {roleCounts.MANAGER}
          </p>
        </button>
        <button
          onClick={() => setFilterRole("MEMBER")}
          className={`p-4 rounded-xl border transition-all ${
            filterRole === "MEMBER"
              ? "bg-gray-50 border-gray-300"
              : "bg-white border-gray-200 hover:bg-gray-50"
          }`}
        >
          <p className="text-sm text-gray-600">멤버</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {roleCounts.MEMBER}
          </p>
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="사용자 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* User Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  사용자
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  역할
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  부서
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  자산
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  티켓
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  가입일
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  상태
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  작업
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-sm text-white font-medium">
                          {user.name[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          user.role === "ADMIN"
                            ? "bg-purple-100"
                            : user.role === "MANAGER"
                            ? "bg-blue-100"
                            : "bg-gray-100"
                        }`}
                      >
                        {getRoleIcon(user.role)}
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${getRoleColor(
                          user.role
                        )}`}
                      >
                        {getRoleText(user.role)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {user.department}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-sm text-gray-900">
                      <Package className="w-4 h-4 text-gray-400" />
                      {user.assetCount}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 text-sm text-gray-900">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {user.ticketCount}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.joinedAt}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                        <Edit className="w-4 h-4 text-gray-500" />
                      </button>
                      <button className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
