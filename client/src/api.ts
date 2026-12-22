const API_BASE = import.meta.env.VITE_API_URL ?? "";

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE}/api${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers
    }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message ?? "Request failed.");
  return payload as T;
}

export interface User {
  id: string; name: string; email: string; role: "ADMIN" | "USER";
}
export interface Customer {
  id: string; name: string; email: string; phone: string | null;
  company: string | null; status: "LEAD" | "ACTIVE" | "INACTIVE";
  notes: string | null; owner_id: string; owner_name?: string;
  created_at: string;
}
export interface SupportQuery { id: string; subject: string; description: string; priority: "LOW" | "MEDIUM" | "HIGH"; status: "OPEN" | "IN_PROGRESS" | "RESOLVED"; admin_response: string | null; created_at: string; updated_at: string; created_by: string; created_by_name?: string; }
export type CustomerInput = Pick<Customer, "name" | "email" | "status"> &
  Partial<Pick<Customer, "phone" | "company" | "notes">>;

export const api = {
  me: () => request<{ user: User }>("/auth/me"),
  login: (email: string, password: string, portal: "ADMIN" | "USER") => request<{ user: User }>("/auth/login", {
    method: "POST", body: JSON.stringify({ email, password, portal })
  }),
  signup: (name: string, email: string, password: string) => request<{ user: User }>("/auth/signup", {
    method: "POST", body: JSON.stringify({ name, email, password })
  }),
  logout: () => request<{ message: string }>("/auth/logout", { method: "POST" }),
  dashboard: () => request<{ data: { total: number; leads: number; active: number; inactive: number } }>("/dashboard"),
  customers: (search = "", status = "") => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    return request<{ data: Customer[]; pagination: { page: number; limit: number; total: number; pages: number } }>(`/customers?${params}`);
  },
  createCustomer: (data: CustomerInput) => request<{ data: Customer }>("/customers", { method: "POST", body: JSON.stringify(data) }),
  updateCustomer: (id: string, data: Partial<CustomerInput>) => request<{ data: Customer }>(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteCustomer: (id: string) => request<{ message: string }>(`/customers/${id}`, { method: "DELETE" }),
  queries: () => request<{ data: SupportQuery[] }>("/queries"),
  createQuery: (data: { subject: string; description: string; priority: SupportQuery["priority"] }) => request<{ data: SupportQuery }>("/queries", { method: "POST", body: JSON.stringify(data) }),
  respondToQuery: (id: string, data: { response: string; status: SupportQuery["status"] }) => request<{ data: SupportQuery }>(`/queries/${id}/respond`, { method: "PATCH", body: JSON.stringify(data) }),
  users: () => request<{ data: User[] }>("/users"),
  createUser: (data: { name: string; email: string; password: string; role: "ADMIN" | "USER" }) =>
    request<{ data: User }>("/users", { method: "POST", body: JSON.stringify(data) })
};
