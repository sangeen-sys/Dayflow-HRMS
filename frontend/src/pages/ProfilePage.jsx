import { useEffect, useState } from "react";
import { Badge } from "../components/common/Badge";
import supabase from "../lib/supabaseClient";
import {
  IconUser,
  IconBriefcase,
  IconBuilding,
  IconCalendar,
  IconInfo,
  IconAlertCircle,
} from "../components/common/Icons";

const employeeColumns = "id, user_id, employee_id, email, role, first_name, last_name, phone, address, date_of_birth, gender, department, job_title, joining_date, status";
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function getProfileDraft(data) {
  return {
    phone: data.phone || "",
    address: data.address || "",
    date_of_birth: data.date_of_birth || "",
    gender: data.gender || "",
    department: data.department || "",
    job_title: data.job_title || "",
  };
}

// ─── Small inline SVG icons not yet in Icons.jsx ────────────────────────────
function IconMail({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polyline points="2,4 12,13 22,4" />
    </svg>
  );
}

function IconPhone({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.15 12 19.79 19.79 0 0 1 1.07 3.4 2 2 0 0 1 3 1h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.09 8.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function IconMapPin({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function IconGender({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="5" />
      <line x1="12" y1="14" x2="12" y2="21" />
      <line x1="9" y1="18" x2="15" y2="18" />
    </svg>
  );
}

function IconShield({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

// ─── Utility helpers ─────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

function getInitials(first, last) {
  const a = first ? first[0].toUpperCase() : "";
  const b = last ? last[0].toUpperCase() : "";
  return a + b || "—";
}

// ─── Sub-component: Profile field row ────────────────────────────────────────
function ProfileField({ icon, label, value }) {
  return (
    <div className="profile-field">
      <div className="profile-field-icon">{icon}</div>
      <div className="profile-field-body">
        <span className="profile-field-label">{label}</span>
        <span className="profile-field-value">{value || "—"}</span>
      </div>
    </div>
  );
}

function EditableProfileField({ icon, label, children }) {
  return (
    <div className="profile-field">
      <div className="profile-field-icon">{icon}</div>
      <div className="profile-field-body">
        <label className="profile-field-label">{label}</label>
        {children}
      </div>
    </div>
  );
}

// ─── Sub-component: Section card ─────────────────────────────────────────────
function ProfileSection({ title, icon, children }) {
  return (
    <div className="profile-section hrms-card">
      <div className="card-header">
        <h3 className="card-title">
          {icon}
          {title}
        </h3>
      </div>
      <div className="profile-fields-grid">{children}</div>
    </div>
  );
}

// ─── Main ProfilePage ─────────────────────────────────────────────────────────
export function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [draft, setDraft] = useState({});

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        const { data: userData, error: userError } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!userData?.user) throw new Error("No authenticated user found");

        const { data: existingProfile, error: profileError } = await supabase
          .from("employees")
          .select(employeeColumns)
          .or(`user_id.eq.${userData.user.id},email.eq.${userData.user.email}`)
          .limit(1)
          .maybeSingle();
        if (profileError) throw profileError;


        let data = existingProfile;
        let profileWasCreated = false;
        if (!data) {
          const { data: createdProfile, error: createError } = await supabase
            .from("employees")
            .insert({
              user_id: userData.user.id,
              employee_id: userData.user.id,
              email: userData.user.email,
              first_name: "New",
              last_name: "Employee",
              role: "employee",
            })
            .select(employeeColumns)
            .limit(1)
            .maybeSingle();
          if (createError) throw createError;
          if (!createdProfile) throw new Error("The new employee profile could not be created");
          data = createdProfile;
          profileWasCreated = true;
        }

        if (mounted) {
          setProfile(data);
          setDraft(getProfileDraft(data));
          setEditing(profileWasCreated);
          setError(null);
        }
      } catch (err) {
        console.error("ProfilePage fetch error:", err);
        if (mounted) {
          setError("Could not load your profile. Please try again.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => { mounted = false; };
  }, []);

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="profile-state-wrapper">
        <div className="profile-loading-spinner" />
        <p className="profile-state-text">Loading profile…</p>
        <style>{profileStyles}</style>
      </div>
    );
  }

  // ── Error state ────────────────────────────────────────────────────────────
  if (error) {
    return (
      <div className="profile-state-wrapper profile-error-wrapper">
        <IconAlertCircle size={36} color="var(--danger)" />
        <p className="profile-state-text" style={{ color: "var(--danger)" }}>{error}</p>
        <style>{profileStyles}</style>
      </div>
    );
  }

  const p = profile || {};
  const fullName = [p.first_name, p.last_name].filter(Boolean).join(" ") || "—";
  const initials = getInitials(p.first_name, p.last_name);

  const updateDraft = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const handleEdit = () => {
    setError(null);
    setSaveError(null);
    setSaveSuccess(false);
    setEditing(true);
  };

  const handleCancel = () => {
    setDraft(getProfileDraft(p));
    setError(null);
    setSaveError(null);
    setSaveSuccess(false);
    setEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userData?.user?.id) throw new Error("No authenticated user found");

      const toNullableText = (value) => {
        if (typeof value !== "string") return null;
        const normalizedValue = value.trim();
        return normalizedValue || null;
      };

      const email = userData.user.email;
      if (!email) throw new Error("The authenticated user does not have an email address");

      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      const session = sessionData?.session;
      if (!session?.user?.id || !session.access_token) throw new Error("No authenticated session found");

      const response = await fetch(`${API_BASE_URL}/employees/${encodeURIComponent(session.user.id)}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          phone: toNullableText(draft.phone),
          address: toNullableText(draft.address),
          date_of_birth: toNullableText(draft.date_of_birth),
          gender: toNullableText(draft.gender),
          department: toNullableText(draft.department),
          job_title: toNullableText(draft.job_title),
        }),
      });

      const responseBody = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(responseBody.message || "Unable to save profile changes");

      const updatedProfile = responseBody.data;
      if (!updatedProfile) throw new Error("The server returned an empty profile");
      setProfile(updatedProfile);
      setDraft(getProfileDraft(updatedProfile));
      setEditing(false);
      setSaveSuccess(true);
    } catch (err) {
      console.error("Profile update error:", err);
      setSaveError(err.message || "Could not save your profile changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // ── Main render ────────────────────────────────────────────────────────────
  return (
    <div className="profile-page animate-fade-in">

      {/* ── Hero Banner ─────────────────────────────────────────────────── */}
      <div className="profile-hero">
        <div className="profile-hero-left">
          <div className="profile-avatar-lg">{initials}</div>
          <div className="profile-hero-info">
            <h2 className="profile-hero-name">{fullName}</h2>
            <div className="profile-hero-meta">
              <span className="profile-hero-meta-item">
                <IconBriefcase size={14} />
                <strong>{p.job_title || "—"}</strong>
              </span>
              <span className="profile-hero-sep">•</span>
              <span className="profile-hero-meta-item">
                <IconBuilding size={14} />
                {p.department || "—"}
              </span>
              <span className="profile-hero-sep">•</span>
              <span className="profile-hero-meta-item">
                ID: <strong>{p.employee_id || "—"}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="profile-hero-right">
          {editing ? (
            <div className="profile-action-group">
              <button className="profile-action-button profile-secondary-button" type="button" onClick={handleCancel} disabled={saving}>
                Cancel
              </button>
              <button className="profile-action-button profile-primary-button" type="submit" form="profile-edit-form" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          ) : (
            <button className="profile-action-button profile-primary-button" type="button" onClick={handleEdit}>
              Edit Profile
            </button>
          )}
          <div className="profile-hero-badges">
            <Badge status={p.status || "active"} size="lg" />
            <Badge status={p.role || "employee"} size="lg" dot={false} />
          </div>
        </div>
      </div>

      {/* ── Two-column layout ───────────────────────────────────────────── */}
      <form id="profile-edit-form" className="profile-grid" onSubmit={handleSave}>

        {/* ── Personal Information ──────────────────────────────────────── */}
        <ProfileSection
          title="Personal Information"
          icon={<IconUser size={18} color="var(--primary)" />}
        >
          <ProfileField
            icon={<IconMail size={17} />}
            label="Email Address"
            value={p.email}
          />
          {editing ? (
            <>
              <EditableProfileField icon={<IconPhone size={17} />} label="Phone Number">
                <input type="tel" inputMode="numeric" pattern="[0-9]*" value={draft.phone} onChange={(event) => updateDraft("phone", event.target.value.replace(/\D/g, ""))} className="profile-edit-input" />
              </EditableProfileField>
              <EditableProfileField icon={<IconCalendar size={17} />} label="Date of Birth">
                <input type="date" value={draft.date_of_birth} onChange={(event) => updateDraft("date_of_birth", event.target.value)} className="profile-edit-input" />
              </EditableProfileField>
              <EditableProfileField icon={<IconGender size={17} />} label="Gender">
                <select value={draft.gender} onChange={(event) => updateDraft("gender", event.target.value)} className="profile-edit-input">
                  <option value="">Select gender</option>
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="non_binary">Non-binary</option>
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
              </EditableProfileField>
              <EditableProfileField icon={<IconMapPin size={17} />} label="Address">
                <textarea value={draft.address} onChange={(event) => updateDraft("address", event.target.value)} className="profile-edit-input profile-edit-textarea" rows="2" />
              </EditableProfileField>
            </>
          ) : (
            <>
              <ProfileField icon={<IconPhone size={17} />} label="Phone Number" value={p.phone} />
              <ProfileField icon={<IconCalendar size={17} />} label="Date of Birth" value={formatDate(p.date_of_birth)} />
              <ProfileField icon={<IconGender size={17} />} label="Gender" value={p.gender} />
              <ProfileField icon={<IconMapPin size={17} />} label="Address" value={p.address} />
            </>
          )}
        </ProfileSection>

        {/* ── Employment Information ────────────────────────────────────── */}
        <ProfileSection
          title="Employment Information"
          icon={<IconBriefcase size={18} color="var(--accent-cyan)" />}
        >
          <ProfileField
            icon={<IconInfo size={17} />}
            label="Employee ID"
            value={p.employee_id}
          />
          {editing ? (
            <>
              <EditableProfileField icon={<IconBuilding size={17} />} label="Department">
                <input value={draft.department} onChange={(event) => updateDraft("department", event.target.value)} className="profile-edit-input" />
              </EditableProfileField>
              <EditableProfileField icon={<IconBriefcase size={17} />} label="Job Title">
                <input value={draft.job_title} onChange={(event) => updateDraft("job_title", event.target.value)} className="profile-edit-input" />
              </EditableProfileField>
            </>
          ) : (
            <>
              <ProfileField icon={<IconBuilding size={17} />} label="Department" value={p.department} />
              <ProfileField icon={<IconBriefcase size={17} />} label="Job Title" value={p.job_title} />
            </>
          )}
          <ProfileField
            icon={<IconCalendar size={17} />}
            label="Joining Date"
            value={formatDate(p.joining_date)}
          />
          <ProfileField
            icon={<IconShield size={17} />}
            label="Role"
            value={p.role ? p.role.charAt(0).toUpperCase() + p.role.slice(1) : "—"}
          />
          <ProfileField
            icon={<IconInfo size={17} />}
            label="Employment Status"
            value={
              <Badge
                status={p.status || "active"}
                size="sm"
                label={p.status ? p.status.charAt(0).toUpperCase() + p.status.slice(1) : "Active"}
              />
            }
          />
        </ProfileSection>
      </form>

      {saveError && <p className="profile-save-message profile-save-error" role="alert">{saveError}</p>}
      {saveSuccess && <p className="profile-save-message profile-save-success" role="status">Profile changes saved successfully.</p>}

      <style>{profileStyles}</style>
    </div>
  );
}

// ─── Scoped styles ────────────────────────────────────────────────────────────
const profileStyles = `
  /* ── Page wrapper ─────────────────────────────── */
  .profile-page {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  /* ── Loading / error states ───────────────────── */
  .profile-state-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    min-height: 300px;
  }

  .profile-error-wrapper {
    color: var(--danger);
  }

  .profile-state-text {
    font-size: 0.95rem;
    color: var(--text-muted);
    font-weight: 500;
  }

  .profile-loading-spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border-subtle);
    border-top-color: var(--primary);
    border-radius: 50%;
    animation: spin 0.75s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  /* ── Hero Banner ──────────────────────────────── */
  .profile-hero {
    background: linear-gradient(135deg, #1e1b4b 0%, #312e81 55%, #1e293b 100%);
    border-radius: var(--radius-xl);
    padding: 28px 36px;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    box-shadow: 0 10px 25px -5px rgba(30, 27, 75, 0.35);
    position: relative;
    overflow: hidden;
  }

  .profile-hero::after {
    content: "";
    position: absolute;
    top: -40%;
    right: -8%;
    width: 280px;
    height: 280px;
    background: radial-gradient(circle, rgba(99,102,241,0.25) 0%, transparent 70%);
    pointer-events: none;
  }

  .profile-hero-left {
    display: flex;
    align-items: center;
    gap: 22px;
    position: relative;
    z-index: 1;
  }

  .profile-avatar-lg {
    width: 80px;
    height: 80px;
    border-radius: 22px;
    background: linear-gradient(135deg, #6366f1 0%, #06b6d4 100%);
    color: #fff;
    font-size: 1.9rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 18px rgba(6, 182, 212, 0.45);
    border: 2.5px solid rgba(255,255,255,0.2);
    letter-spacing: -0.02em;
  }

  .profile-hero-name {
    font-size: 1.55rem;
    font-weight: 800;
    color: #fff;
    letter-spacing: -0.025em;
    margin: 0 0 6px;
  }

  .profile-hero-meta {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 0.84rem;
    color: #cbd5e1;
  }

  .profile-hero-meta-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }

  .profile-hero-sep {
    color: #475569;
  }

  .profile-hero-right {
    align-items: flex-end;
    display: flex;
    flex-direction: column;
    gap: 12px;
    position: relative;
    z-index: 1;
  }

  .profile-action-group {
    display: flex;
    gap: 8px;
  }

  .profile-action-button {
    border: 0;
    border-radius: 9px;
    cursor: pointer;
    font-size: 0.78rem;
    font-weight: 700;
    padding: 9px 13px;
    transition: background 0.2s, opacity 0.2s;
  }

  .profile-primary-button {
    background: var(--primary);
    color: #fff;
  }

  .profile-primary-button:hover { background: var(--primary-hover); }
  .profile-action-button:disabled { cursor: not-allowed; opacity: 0.65; }

  .profile-secondary-button {
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
  }

  .profile-edit-input {
    background: var(--bg-surface);
    border: 1px solid var(--border-subtle);
    border-radius: 7px;
    color: var(--text-main);
    font: inherit;
    font-size: 0.88rem;
    max-width: 100%;
    padding: 7px 9px;
    width: 100%;
  }

  .profile-edit-input:focus {
    border-color: var(--primary);
    outline: 2px solid var(--primary-glow);
  }

  .profile-edit-textarea { resize: vertical; }

  .profile-save-message {
    border-radius: var(--radius-md);
    font-size: 0.86rem;
    font-weight: 600;
    padding: 12px 16px;
  }

  .profile-save-success {
    background: var(--success-bg);
    border: 1px solid var(--success-border);
    color: #047857;
  }

  .profile-save-error {
    background: var(--danger-bg);
    border: 1px solid var(--danger-border);
    color: #b91c1c;
  }

  .profile-hero-badges {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 8px;
  }

  /* ── Two-column info grid ─────────────────────── */
  .profile-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    align-items: start;
  }

  .profile-section {
    padding: 24px 28px;
  }

  /* ── Field rows ───────────────────────────────── */
  .profile-fields-grid {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  .profile-field {
    display: flex;
    align-items: flex-start;
    gap: 14px;
    padding: 13px 0;
    border-bottom: 1px solid var(--border-subtle);
    transition: background 0.15s;
  }

  .profile-field:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .profile-field:first-child {
    padding-top: 0;
  }

  .profile-field-icon {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    background: var(--bg-surface-subtle);
    border: 1px solid var(--border-subtle);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
    flex-shrink: 0;
    margin-top: 1px;
  }

  .profile-field-body {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .profile-field-label {
    font-size: 0.72rem;
    font-weight: 600;
    color: var(--text-subtle);
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .profile-field-value {
    font-size: 0.92rem;
    font-weight: 500;
    color: var(--text-main);
    word-break: break-word;
  }

  /* ── Responsive ───────────────────────────────── */
  @media (max-width: 1024px) {
    .profile-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 768px) {
    .profile-hero {
      flex-direction: column;
      align-items: flex-start;
      padding: 22px 20px;
    }

    .profile-hero-right {
      align-items: flex-start;
      width: 100%;
    }

    .profile-hero-badges {
      flex-direction: row;
      align-items: flex-start;
    }

    .profile-avatar-lg {
      width: 64px;
      height: 64px;
      font-size: 1.5rem;
    }

    .profile-hero-name {
      font-size: 1.25rem;
    }

    .profile-section {
      padding: 20px 18px;
    }
  }
`;
