import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Check, ChevronDown,
  CircleUserRound, LayoutDashboard, LogOut, Menu, Plus, Search, ShieldCheck,
  Trash2, Users, X, Pencil, LoaderCircle, Eye, EyeOff, MessageSquare, Send
} from "lucide-react";
import { api, type Customer, type CustomerInput, type User, type SupportQuery } from "./api";

type Stats = { total: number; leads: number; active: number; inactive: number };
const emptyStats: Stats = { total: 0, leads: 0, active: 0, inactive: 0 };

function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [portal, setPortal] = useState<"ADMIN" | "USER">("USER");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const result = mode === "signup"
        ? await api.signup(name, email, password)
        : await api.login(email, password, portal);
      onLogin(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to continue.");
    } finally { setBusy(false); }
  }

  return <main className="login-page">
    <section className="login-card">
      <div className="brand-mark"><BriefcaseBusiness size={22} /></div>
      <p className="eyebrow">CUSTOMER RELATIONSHIP MANAGEMENT</p>
      <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="muted">{mode === "login" ? "Choose your account type and sign in." : "Register as a team member to get started."}</p>
      <div className="auth-tabs" role="tablist" aria-label="Account access">
        <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); }}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setPortal("USER"); setError(""); }}>Sign up</button>
      </div>
      {mode === "login" && <div className="portal-switch" aria-label="Choose login type">
        <button type="button" className={portal === "USER" ? "active" : ""} onClick={() => setPortal("USER")}><CircleUserRound size={16}/> User login</button>
        <button type="button" className={portal === "ADMIN" ? "active" : ""} onClick={() => setPortal("ADMIN")}><ShieldCheck size={16}/> Admin login</button>
      </div>}
      <form onSubmit={submit} className="form-stack">
        {mode === "signup" && <label>Full name<input value={name} onChange={e => setName(e.target.value)} autoComplete="name" minLength={2} maxLength={100} required /></label>}
        <label>Email address<input type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required /></label>
        <label>Password<div className="password-field"><input type={showPassword ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e => setPassword(e.target.value)} minLength={mode === "signup" ? 12 : 1} maxLength={128} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(v => !v)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></label>
        {mode === "signup" && <p className="field-hint">Use at least 12 characters. Public sign-up creates a standard User account. Admin accounts are created by an administrator.</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button primary full" disabled={busy}>{busy ? <LoaderCircle className="spin" size={17}/> : null}{mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="login-foot"><ShieldCheck size={13}/> Secure access for your team</p>
    </section>
  </main>;
}

function CustomerModal({ customer, onClose, onSave }: {
  customer: Customer | null; onClose: () => void; onSave: (data: CustomerInput) => Promise<void>;
}) {
  const [form, setForm] = useState({
    name: customer?.name ?? "", email: customer?.email ?? "",
    phone: customer?.phone ?? "", company: customer?.company ?? "",
    status: customer?.status ?? "LEAD" as Customer["status"], notes: customer?.notes ?? ""
  });
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  function field(key: keyof typeof form, value: string) { setForm(old => ({ ...old, [key]: value })); }
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    try { await onSave({ ...form, phone: form.phone || null, company: form.company || null, notes: form.notes || null }); onClose(); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not save customer."); }
    finally { setBusy(false); }
  }
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="customer-modal-title">
      <div className="modal-head"><div><p className="eyebrow">{customer ? "CUSTOMER DETAILS" : "NEW RECORD"}</p><h2 id="customer-modal-title">{customer ? "Edit customer" : "Add customer"}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button></div>
      <form onSubmit={submit} className="form-stack">
        <div className="form-grid">
          <label>Full name *<input value={form.name} onChange={e => field("name", e.target.value)} minLength={2} maxLength={120} required /></label>
          <label>Email address *<input type="email" value={form.email} onChange={e => field("email", e.target.value)} required /></label>
          <label>Phone<input value={form.phone} onChange={e => field("phone", e.target.value)} maxLength={30} /></label>
          <label>Company<input value={form.company} onChange={e => field("company", e.target.value)} maxLength={120} /></label>
          <label className="wide">Status<select value={form.status} onChange={e => field("status", e.target.value)}><option value="LEAD">Lead</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
          <label className="wide">Notes<textarea value={form.notes} onChange={e => field("notes", e.target.value)} rows={3} maxLength={2000} /></label>
        </div>
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions"><button type="button" className="button secondary" onClick={onClose}>Cancel</button><button className="button primary" disabled={busy}>{busy ? "Saving…" : customer ? "Save changes" : "Add customer"}</button></div>
      </form>
    </section>
  </div>;
}

function AppShell({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<Stats>(emptyStats);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [modal, setModal] = useState<Customer | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [showUsers, setShowUsers] = useState(false);
  const [showQueries, setShowQueries] = useState(false);
  const [queries, setQueries] = useState<SupportQuery[]>([]);
  const [querySubject, setQuerySubject] = useState("");
  const [queryDescription, setQueryDescription] = useState("");
  const [queryPriority, setQueryPriority] = useState<SupportQuery["priority"]>("MEDIUM");
  const [queryReply, setQueryReply] = useState<Record<string, string>>({});
  const [queryStatus, setQueryStatus] = useState<Record<string, SupportQuery["status"]>>({});
  const [queryError, setQueryError] = useState("");
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "USER" as "ADMIN" | "USER" });
  const [userError, setUserError] = useState("");
  const [showNewUserPassword, setShowNewUserPassword] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [customerResult, statsResult] = await Promise.all([api.customers(search, status), api.dashboard()]);
      setCustomers(customerResult.data); setStats(statsResult.data);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to load CRM data."); }
    finally { setLoading(false); }
  }, [search, status]);

  useEffect(() => { void refresh(); }, [refresh]);
  async function loadQueries() {
    try { const result = await api.queries(); setQueries(result.data); setShowQueries(true); setShowUsers(false); setQueryError(""); }
    catch (err) { setQueryError(err instanceof Error ? err.message : "Unable to load queries."); }
  }
  async function submitQuery(event: FormEvent) {
    event.preventDefault(); setQueryError("");
    try { await api.createQuery({ subject: querySubject, description: queryDescription, priority: queryPriority }); setQuerySubject(""); setQueryDescription(""); setQueryPriority("MEDIUM"); setNotice("Your query has been submitted to Admin."); await loadQueries(); }
    catch (err) { setQueryError(err instanceof Error ? err.message : "Unable to submit query."); }
  }
  async function replyQuery(query: SupportQuery) {
    const response = queryReply[query.id]?.trim();
    if (!response) { setQueryError("Please enter an Admin response."); return; }
    try { await api.respondToQuery(query.id, { response, status: queryStatus[query.id] ?? "IN_PROGRESS" }); setQueryReply(old => ({ ...old, [query.id]: "" })); setNotice("Query response sent."); await loadQueries(); }
    catch (err) { setQueryError(err instanceof Error ? err.message : "Unable to respond to query."); }
  }
  const greeting = useMemo(() => user.name.split(" ")[0], [user.name]);

  async function saveCustomer(data: CustomerInput) {
    if (modal) await api.updateCustomer(modal.id, data); else await api.createCustomer(data);
    setNotice(modal ? "Customer details updated." : "Customer added successfully.");
    await refresh();
  }
  async function removeCustomer(customer: Customer) {
    if (!window.confirm(`Delete ${customer.name}? This action cannot be undone.`)) return;
    try { await api.deleteCustomer(customer.id); setNotice("Customer deleted."); await refresh(); }
    catch (err) { setError(err instanceof Error ? err.message : "Unable to delete customer."); }
  }
  async function loadUsers() {
    try { const result = await api.users(); setUsers(result.data); setShowUsers(true); setShowQueries(false); setUserError(""); }
    catch (err) { setUserError(err instanceof Error ? err.message : "Unable to load users."); }
  }
  async function addUser(event: FormEvent) {
    event.preventDefault(); setUserError("");
    try {
      await api.createUser(newUser); setNewUser({ name: "", email: "", password: "", role: "USER" });
      await loadUsers(); setNotice("Team member created.");
    } catch (err) { setUserError(err instanceof Error ? err.message : "Unable to create user."); }
  }

  return <div className={`app-layout ${user.role === "ADMIN" ? "admin-workspace" : "user-workspace"}`}>
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <div className="sidebar-brand"><div className="brand-mark small"><BriefcaseBusiness size={18}/></div><span>clear<span className="brand-accent">crm</span></span><button className="icon-button mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <p className="nav-label">WORKSPACE</p>
      <button className={`nav-link ${!showUsers && !showQueries ? "selected" : ""}`} onClick={() => { setShowUsers(false); setShowQueries(false); setMobileNav(false); }}><LayoutDashboard size={18}/> Overview</button>
      <button className={`nav-link ${showQueries ? "selected" : ""}`} onClick={() => { void loadQueries(); setMobileNav(false); }}><MessageSquare size={18}/> {user.role === "ADMIN" ? "Customer queries" : "My queries"}</button>
      {user.role === "ADMIN" && <button className={`nav-link ${showUsers ? "selected" : ""}`} onClick={() => { void loadUsers(); setMobileNav(false); }}><Users size={18}/> Team members <span className="admin-mini">ADMIN</span></button>}
      <div className="sidebar-bottom"><div className="security-note"><ShieldCheck size={17}/><div><strong>Protected workspace</strong><span>Your data stays private</span></div></div><div className="profile-row"><div className="avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="profile-info"><strong>{user.name}</strong><span>{user.role === "ADMIN" ? "Administrator" : "Team member"}</span></div><button className="icon-button" onClick={onLogout} title="Sign out" aria-label="Sign out"><LogOut size={17}/></button></div></div>
    </aside>
    {mobileNav && <div className="nav-scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> {showUsers ? "Team members" : showQueries ? "Customer queries" : "Overview"}</div><div className="topbar-right"><span className="workspace-chip">{user.role === "ADMIN" ? "ADMIN CONTROL CENTER" : "MY CUSTOMER SPACE"}</span><div className="top-avatar">{user.name.slice(0, 1).toUpperCase()}</div></div></header>
      <div className="content">
        <div className="page-heading"><div><p className="eyebrow">{showUsers ? "PEOPLE & PERMISSIONS" : showQueries ? "SUPPORT CENTER" : user.role === "ADMIN" ? "ADMINISTRATOR WORKSPACE" : "YOUR CUSTOMER WORKSPACE"}</p><h1>{showUsers ? "Team members" : showQueries ? "Customer queries" : user.role === "ADMIN" ? "Workspace overview" : `Welcome back, ${greeting}`}</h1><p className="muted">{showUsers ? "Create accounts and manage access for your team." : showQueries ? "Raise, track and respond to customer support queries." : user.role === "ADMIN" ? "Monitor customer activity and manage your team’s workspace." : "Keep your customer relationships organized in one place."}</p></div>{!showUsers && !showQueries && <button className="button primary" onClick={() => setModal(null)}><Plus size={17}/> Add customer</button>}</div>
        {notice && <div className="notice"><Check size={16}/>{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
        {error && <div className="alert-error">{error}<button onClick={() => void refresh()}>Retry</button></div>}
        {showQueries ? <>
          {queryError && <div className="alert-error">{queryError}<button onClick={() => setQueryError("")}>Dismiss</button></div>}
          {user.role === "USER" && <section className="panel query-compose"><div className="panel-heading"><div><h2>Raise a query</h2><p className="muted">Send a question or issue to your administrator.</p></div></div><form className="query-form" onSubmit={submitQuery}><label>Subject<input value={querySubject} onChange={e => setQuerySubject(e.target.value)} maxLength={150} required placeholder="e.g. Customer payment issue"/></label><div className="form-grid"><label>Priority<select value={queryPriority} onChange={e => setQueryPriority(e.target.value as SupportQuery["priority"])}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select></label><label>Description<textarea value={queryDescription} onChange={e => setQueryDescription(e.target.value)} rows={3} maxLength={3000} required placeholder="Explain the issue or request…"/></label></div><button className="button primary" type="submit"><Send size={15}/> Submit query</button></form></section>}
          <section className="panel query-list"><div className="panel-heading"><div><h2>{user.role === "ADMIN" ? "All submitted queries" : "My submitted queries"}</h2><p className="muted">{queries.length} queries · Replies and status updates appear here.</p></div><span className="count-pill">{queries.filter(q => q.status !== "RESOLVED").length} open</span></div>
            {queries.map(query => <article className="query-card" key={query.id}><div className="query-card-head"><div><h3>{query.subject}</h3><p className="muted">{user.role === "ADMIN" ? `Raised by ${query.created_by_name ?? "Team member"} · ` : ""}{new Date(query.created_at).toLocaleString()}</p></div><div className="query-badges"><span className={`priority-pill ${query.priority.toLowerCase()}`}>{query.priority}</span><span className={`query-status ${query.status.toLowerCase()}`}>{query.status.replace("_", " ")}</span></div></div><p className="query-description">{query.description}</p>{query.admin_response && <div className="admin-response"><strong><ShieldCheck size={14}/> Admin response</strong><p>{query.admin_response}</p></div>}
              {user.role === "ADMIN" && <div className="query-reply"><label>Reply to employee<textarea rows={2} value={queryReply[query.id] ?? ""} onChange={e => setQueryReply(old => ({ ...old, [query.id]: e.target.value }))} placeholder="Write your response…"/></label><div className="reply-actions"><select value={queryStatus[query.id] ?? (query.status === "OPEN" ? "IN_PROGRESS" : query.status)} onChange={e => setQueryStatus(old => ({ ...old, [query.id]: e.target.value as SupportQuery["status"] }))}><option value="OPEN">Open</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select><button className="button primary" onClick={() => void replyQuery(query)}><Send size={14}/> Send response</button></div></div>}
            </article>)}{queries.length === 0 && <div className="empty-state"><MessageSquare size={24}/><strong>No queries yet</strong><span>Submitted queries will appear here.</span></div>}
          </section>
        </> : showUsers ? <section className="panel team-panel">
          <div className="panel-heading"><div><h2>Workspace access</h2><p className="muted">Only administrators can create team accounts.</p></div><span className="count-pill">{users.length} members</span></div>
          {user.role === "ADMIN" && <form className="user-create" onSubmit={addUser}>
            <h3>Add a team member</h3><div className="form-grid">
              <label>Full name<input value={newUser.name} onChange={e => setNewUser(v => ({...v, name:e.target.value}))} required minLength={2}/></label>
              <label>Email<input type="email" value={newUser.email} onChange={e => setNewUser(v => ({...v, email:e.target.value}))} required/></label>
              <label>Password (12+ characters)<div className="password-field"><input type={showNewUserPassword ? "text" : "password"} value={newUser.password} onChange={e => setNewUser(v => ({...v, password:e.target.value}))} required minLength={12}/><button type="button" className="password-toggle" onClick={() => setShowNewUserPassword(v => !v)} aria-label={showNewUserPassword ? "Hide password" : "Show password"}>{showNewUserPassword ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div></label>
              <label>Role<select value={newUser.role} onChange={e => setNewUser(v => ({...v, role:e.target.value as "ADMIN"|"USER"}))}><option value="USER">User</option><option value="ADMIN">Admin</option></select></label>
            </div>{userError && <p className="form-error">{userError}</p>}<button className="button primary" type="submit">Create account</button>
          </form>}
          <div className="table-wrap"><table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th></tr></thead><tbody>{users.map(member => <tr key={member.id}><td><strong>{member.name}</strong></td><td>{member.email}</td><td><span className={`role-pill ${member.role.toLowerCase()}`}>{member.role}</span></td></tr>)}</tbody></table>{!users.length && <p className="empty-state">No team members found.</p>}</div>
        </section> : <>
          <section className="stats-grid">
            <StatCard label="Total customers" value={stats.total} icon={<Users size={19}/>} tone="blue" />
            <StatCard label="Potential leads" value={stats.leads} icon={<Activity size={19}/>} tone="amber" />
            <StatCard label="Active customers" value={stats.active} icon={<ArrowUpRight size={19}/>} tone="green" />
            <StatCard label="Inactive customers" value={stats.inactive} icon={<ArrowDownRight size={19}/>} tone="slate" />
          </section>
          <section className="panel">
            <div className="panel-heading list-heading"><div><h2>Customers</h2><p className="muted">Keep track of your customer relationships.</p></div><span className="count-pill">{stats.total} total</span></div>
            <div className="toolbar"><div className="search-box"><Search size={17}/><input placeholder="Search name, email or company…" value={search} onChange={e => setSearch(e.target.value)}/>{search && <button onClick={() => setSearch("")} aria-label="Clear search"><X size={15}/></button>}</div><select className="filter-select" value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option><option value="LEAD">Lead</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
            <div className="table-wrap"><table><thead><tr><th>CUSTOMER</th><th>COMPANY</th><th>STATUS</th>{user.role === "ADMIN" && <th>OWNER</th>}<th>ADDED</th><th className="actions-head">ACTIONS</th></tr></thead><tbody>
              {loading ? <tr><td colSpan={user.role === "ADMIN" ? 6 : 5} className="loading-cell"><LoaderCircle className="spin" size={20}/> Loading customers…</td></tr> :
              customers.map(customer => <tr key={customer.id}><td><div className="customer-cell"><div className="customer-avatar">{customer.name.slice(0,1).toUpperCase()}</div><div><strong>{customer.name}</strong><span>{customer.email}</span></div></div></td><td>{customer.company || "—"}</td><td><Status status={customer.status}/></td>{user.role === "ADMIN" && <td>{customer.owner_name || "—"}</td>}<td>{new Date(customer.created_at).toLocaleDateString()}</td><td><div className="row-actions"><button className="icon-button" title="Edit" aria-label={`Edit ${customer.name}`} onClick={() => setModal(customer)}><Pencil size={16}/></button><button className="icon-button danger-icon" title="Delete" aria-label={`Delete ${customer.name}`} onClick={() => void removeCustomer(customer)}><Trash2 size={16}/></button></div></td></tr>)}
            </tbody></table>{!loading && customers.length === 0 && <div className="empty-state"><div className="empty-icon"><Users size={22}/></div><strong>No customers found</strong><span>Try changing your search or add a new customer.</span><button className="button secondary" onClick={() => setModal(null)}><Plus size={16}/> Add first customer</button></div>}</div>
            <div className="table-footer"><span>Showing {customers.length} of {stats.total} customers</span><span>Customer records are securely scoped by account.</span></div>
          </section>
        </>}
        <footer className="footer">ClearCRM <span>·</span> Customer relationships, made simple.</footer>
      </div>
    </main>
    {modal !== undefined && <CustomerModal customer={modal} onClose={() => setModal(undefined)} onSave={saveCustomer}/>}
  </div>;
}

function StatCard({ label, value, icon, tone }: { label: string; value: number; icon: ReactNode; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><span className="stat-label">{label}</span><strong className="stat-value">{value.toLocaleString()}</strong><span className="stat-caption">Current workspace</span></div>;
}
function Status({ status }: { status: Customer["status"] }) {
  return <span className={`status-pill ${status.toLowerCase()}`}><i/> {status.charAt(0) + status.slice(1).toLowerCase()}</span>;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState("");
  useEffect(() => {
    api.me().then(result => setUser(result.user)).catch(() => setUser(null)).finally(() => setChecking(false));
  }, []);
  async function logout() { await api.logout().catch(() => undefined); setUser(null); }
  if (checking) return <div className="screen-loading"><LoaderCircle className="spin" size={24}/> Loading your workspace…</div>;
  return user ? <AppShell user={user} onLogout={() => void logout()}/> : <Login onLogin={setUser}/>;
}
