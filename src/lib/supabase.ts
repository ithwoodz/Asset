import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "Supabase env missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local"
  );
}

export const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

// DB row types (matches Supabase tables)
export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "MEMBER";
  department: string;
  status: string;
  joined_at: string;
  created_at?: string;
};

export type CompanyRow = {
  id: string;
  name: string;
  created_at?: string;
};

export type ProfileRow = {
  id: string;
  company_id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "MEMBER";
  department: string;
  status: string;
  joined_at: string;
  created_at?: string;
};

export type AssetRow = {
  id: string;
  name: string;
  category: string;
  type: "PHYSICAL" | "DIGITAL";
  status: string;
  assigned_to: string | null;
  assigned_to_user_id: string | null;
  company_id: string;
  purchase_date: string | null;
  purchase_cost: number | null;
  qr_code: string | null;
  description: string | null;
  created_at?: string;
};

export type TicketRow = {
  id: string;
  title: string;
  description: string | null;
  status: "OPEN" | "IN_PROGRESS" | "CLOSED";
  priority: string;
  asset_id: string | null;
  asset_name: string | null;
  company_id: string;
  requester: string;
  assignee: string | null;
  created_at: string;
  updated_at: string;
};

export type TicketActivityRow = {
  id: string;
  ticket_id: string;
  type: string;
  user_name: string;
  content: string | null;
  created_at: string;
};

export type AssetAssignmentRow = {
  id: string;
  asset_id: string;
  user_name: string;
  assigned_at: string;
  returned_at: string | null;
  status: string;
  created_at?: string;
};
