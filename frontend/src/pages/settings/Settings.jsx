import { useState, useEffect, useCallback } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import PageHeader from "../../layouts/PageHeader";
import settingsService from "../../services/settingsService";
import useAuth from "../../hooks/useAuth";
import { getProfileImageUrl } from "../../utils/profileImage";
import "./Settings.css";

// ─── tiny inline notification ────────────────────────────────────────────────
function Notification({ msg }) {
  if (!msg) return null;
  return (
    <div className={`settings-message ${msg.type === "error" ? "error" : ""}`}>
      {msg.text}
    </div>
  );
}

// ─── Reusable Modal shell ─────────────────────────────────────────────────────
function Modal({ title, onClose, onSubmit, saving, children, submitLabel = "Save Changes" }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-container">
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close-btn" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={onSubmit}>
          <div className="modal-body">{children}</div>
          <div className="modal-footer">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Saving…" : submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Form helpers ─────────────────────────────────────────────────────────────
function Field({ label, children }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      {children}
    </div>
  );
}

function Toggle({ id, label, hint, checked, onChange }) {
  return (
    <div className="form-switch">
      <label htmlFor={id}>
        <strong>{label}</strong>
        {hint && <><br /><small>{hint}</small></>}
      </label>
      <input id={id} type="checkbox" className="switch-input" checked={checked} onChange={onChange} />
    </div>
  );
}

// ─── Main Settings component ──────────────────────────────────────────────────
export default function Settings() {
  const { user, setUser } = useAuth();
  const [settings, setSettings] = useState({
    max_borrow_limit: "5",
    loan_period_days: "14",
    daily_fine_rate: "50",
    reservation_expiry_days: "3",
    email_overdue_alerts: "true",
    email_fine_alerts: "true",
    system_currency: "PKR",
    maintenance_mode: "false",
  });

  const [profile, setProfile] = useState({
    username: "", full_name: "", email: "", phone: "", address: "", profile_image: "",
  });
  const [selectedImage, setSelectedImage] = useState(null);

  const [theme, setTheme] = useState(localStorage.getItem("app_theme") || "Light Mode");
  const [activeModal, setActiveModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  const [pwdData, setPwdData] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });

  // ── Load data on mount ──────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([
        settingsService.getSettings(),
        settingsService.getProfile(),
      ]);
      if (sRes.settings) setSettings(s => ({ ...s, ...sRes.settings }));
      if (pRes.profile) {
        const p = pRes.profile;
        setProfile({
          username:  p.username  || "",
          full_name: p.full_name || "",
          email:     p.email     || "",
          phone:     p.phone     || "",
          address:   p.address   || "",
          profile_image: p.profile_image || "",
        });
      }
    } catch (err) {
      console.error("Settings load error:", err);
      notify("Could not load settings — make sure you are logged in as Admin.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // restore theme on mount
    const saved = localStorage.getItem("app_theme") || "Light Mode";
    applyTheme(saved);
    loadData();
  }, [loadData]);

  // ── Helpers ─────────────────────────────────────────────────────────────────
  function applyTheme(t) {
    if (t === "Dark Mode") document.documentElement.classList.add("dark-theme");
    else document.documentElement.classList.remove("dark-theme");
  }

  function notify(text, type = "success") {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 4500);
  }

  function errorMsg(err) {
    if (err?.response?.data?.message) return err.response.data.message;
    if (err?.message) return err.message;
    return "An unexpected error occurred. Please try again.";
  }

  function closeModal() {
    setActiveModal(null);
    setSelectedImage(null);
    setPwdData({ currentPassword: "", newPassword: "", confirmPassword: "" });
  }

  // ── Handlers ─────────────────────────────────────────────────────────────────

  // 1. Account & Profile
  async function handleSaveProfile(e) {
    e.preventDefault();
    if (!profile.username.trim()) { notify("Username cannot be empty.", "error"); return; }
    setSaving(true);
    try {
      const response = await settingsService.updateProfile(profile);
      let uploadedImagePath = profile.profile_image;
      if (selectedImage) {
        const imageData = new FormData();
        imageData.append("profile_image", selectedImage);
        const imageResponse = await settingsService.uploadProfileImage(imageData);
        uploadedImagePath = imageResponse.profile_image;
      }
      if (user) {
        const updatedUser = {
          ...user,
          username: response.profile?.username || profile.username,
          full_name: profile.full_name,
          email: profile.email,
          phone: profile.phone,
          address: profile.address,
          profile_image: uploadedImagePath,
        };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        setUser(updatedUser);
      }
      window.dispatchEvent(new Event("profile-updated"));
      notify(selectedImage ? "✅ Profile and picture updated successfully!" : "✅ Profile updated successfully!");
      closeModal();
      loadData();
    } catch (err) {
      console.error("Profile update error:", err.response || err);
      notify("❌ " + errorMsg(err), "error");
    } finally { setSaving(false); }
  }

  // 2. Library Rules
  async function handleSaveRules(e) {
    e.preventDefault();
    const payload = {
      max_borrow_limit:       settings.max_borrow_limit,
      loan_period_days:       settings.loan_period_days,
      daily_fine_rate:        settings.daily_fine_rate,
      reservation_expiry_days: settings.reservation_expiry_days,
    };
    setSaving(true);
    try {
      await settingsService.updateSettings(payload);
      notify("✅ Library rules saved successfully!");
      closeModal();
      loadData();
    } catch (err) {
      console.error("Rules update error:", err.response || err);
      notify("❌ " + errorMsg(err), "error");
    } finally { setSaving(false); }
  }

  // 3. Notifications
  async function handleSaveNotifications(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateSettings({
        email_overdue_alerts: settings.email_overdue_alerts,
        email_fine_alerts:    settings.email_fine_alerts,
      });
      notify("✅ Notification preferences saved!");
      closeModal();
      loadData();
    } catch (err) {
      console.error("Notifications update error:", err.response || err);
      notify("❌ " + errorMsg(err), "error");
    } finally { setSaving(false); }
  }

  // 4. Appearance
  function handleSaveAppearance(e) {
    e.preventDefault();
    localStorage.setItem("app_theme", theme);
    applyTheme(theme);
    notify(`✅ Theme switched to ${theme}!`);
    closeModal();
  }

  // 5. Security
  async function handleSaveSecurity(e) {
    e.preventDefault();
    if (!pwdData.currentPassword) { notify("Current password is required.", "error"); return; }
    if (pwdData.newPassword.length < 6) { notify("New password must be at least 6 characters.", "error"); return; }
    if (pwdData.newPassword !== pwdData.confirmPassword) { notify("New passwords do not match.", "error"); return; }
    setSaving(true);
    try {
      await settingsService.changePassword({
        currentPassword: pwdData.currentPassword,
        newPassword:     pwdData.newPassword,
      });
      notify("✅ Password updated successfully!");
      closeModal();
    } catch (err) {
      console.error("Password change error:", err.response || err);
      notify("❌ " + errorMsg(err), "error");
    } finally { setSaving(false); }
  }

  // 6. System Preferences
  async function handleSavePreferences(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await settingsService.updateSettings({
        system_currency:  settings.system_currency,
        maintenance_mode: settings.maintenance_mode,
      });
      notify("✅ System preferences saved!");
      closeModal();
      loadData();
    } catch (err) {
      console.error("Prefs update error:", err.response || err);
      notify("❌ " + errorMsg(err), "error");
    } finally { setSaving(false); }
  }

  // ── Cards metadata ────────────────────────────────────────────────────────
  const cards = [
    {
      key: "account",
      icon: "👤",
      title: "Account & Profile",
      description: "Manage your profile information, password, and secure account access.",
      status: profile.full_name || profile.username || "Active",
      action: "Edit Profile",
    },
    {
      key: "rules",
      icon: "📚",
      title: "Library Rules",
      description: "Configure borrowing limits, due dates, fine policies, and circulation rules.",
      status: `Limit: ${settings.max_borrow_limit} | ${settings.daily_fine_rate} ${settings.system_currency}/day`,
      action: "Review Rules",
    },
    {
      key: "notifications",
      icon: "🔔",
      title: "Notifications",
      description: "Control alerts for overdue books, reservations, and fine reminders.",
      status: settings.email_overdue_alerts === "true" ? "Enabled" : "Disabled",
      action: "Manage Alerts",
    },
    {
      key: "appearance",
      icon: "🎨",
      title: "Appearance",
      description: "Customize dashboard theme, layout density, and visual preferences.",
      status: theme,
      action: "Customize",
    },
    {
      key: "security",
      icon: "🔐",
      title: "Security",
      description: "Manage authentication settings, passwords, and account protection.",
      status: "Protected",
      action: "Security Settings",
    },
    {
      key: "preferences",
      icon: "⚙️",
      title: "System Preferences",
      description: "Manage application behavior and administrative preferences.",
      status: settings.maintenance_mode === "true"
        ? "Maintenance"
        : settings.system_currency,
      action: "Configure",
    },
  ];

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <section className="resource-page">
      <PageHeader
        title="Settings"
        description="Manage account preferences, library configuration, and system controls."
      />

      <Notification msg={notification} />

      <div className="settings-grid">
        {cards.map((card) => (
          <Card className="settings-card" key={card.key}>
            <div className="settings-icon">{card.icon}</div>
            <div className="settings-content">
              <div className="settings-header">
                <h2>{card.title}</h2>
                <span className="settings-status">{card.status}</span>
              </div>
              <p>{card.description}</p>
              <Button
                variant="primary"
                onClick={() => setActiveModal(card.key)}
                disabled={loading}
              >
                {card.action}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* ══════════════════ MODALS ══════════════════ */}

      {/* 1 — Account & Profile */}
      {activeModal === "account" && (
        <Modal
          title="👤 Account & Profile"
          onClose={closeModal}
          onSubmit={handleSaveProfile}
          saving={saving}
        >
          <div className="profile-picture-picker">
            {selectedImage || profile.profile_image ? (
              <img
                src={selectedImage ? URL.createObjectURL(selectedImage) : getProfileImageUrl(profile.profile_image)}
                alt="Profile preview"
                className="profile-picture-preview"
              />
            ) : (
              <div className="profile-picture-placeholder">Photo</div>
            )}
            <label className="profile-picture-upload">
              Upload picture
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => setSelectedImage(event.target.files?.[0] || null)}
              />
            </label>
          </div>
          <Field label="Username">
            <input
              className="form-control"
              type="text"
              value={profile.username}
              onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
              required
            />
          </Field>
          <Field label="Full Name">
            <input
              className="form-control"
              type="text"
              placeholder="e.g. John Smith"
              value={profile.full_name}
              onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))}
            />
          </Field>
          <Field label="Email Address">
            <input
              className="form-control"
              type="email"
              placeholder="e.g. admin@library.com"
              value={profile.email}
              onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
            />
          </Field>
          <Field label="Phone Number">
            <input
              className="form-control"
              type="text"
              placeholder="e.g. 0300-1234567"
              value={profile.phone}
              onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))}
            />
          </Field>
          <Field label="Address">
            <input
              className="form-control"
              type="text"
              placeholder="e.g. 123 Library Road, Lahore"
              value={profile.address}
              onChange={e => setProfile(p => ({ ...p, address: e.target.value }))}
            />
          </Field>
        </Modal>
      )}

      {/* 2 — Library Rules */}
      {activeModal === "rules" && (
        <Modal
          title="📚 Library Rules"
          onClose={closeModal}
          onSubmit={handleSaveRules}
          saving={saving}
          submitLabel="Save Rules"
        >
          <Field label="Max Books per Member">
            <input
              className="form-control"
              type="number"
              min="1" max="50"
              value={settings.max_borrow_limit}
              onChange={e => setSettings(s => ({ ...s, max_borrow_limit: e.target.value }))}
              required
            />
          </Field>
          <Field label="Standard Loan Period (Days)">
            <input
              className="form-control"
              type="number"
              min="1" max="365"
              value={settings.loan_period_days}
              onChange={e => setSettings(s => ({ ...s, loan_period_days: e.target.value }))}
              required
            />
          </Field>
          <Field label={`Daily Overdue Fine Rate (${settings.system_currency})`}>
            <input
              className="form-control"
              type="number"
              min="0" step="1"
              value={settings.daily_fine_rate}
              onChange={e => setSettings(s => ({ ...s, daily_fine_rate: e.target.value }))}
              required
            />
          </Field>
          <Field label="Reservation Expiry / Hold Period (Days)">
            <input
              className="form-control"
              type="number"
              min="1" max="30"
              value={settings.reservation_expiry_days}
              onChange={e => setSettings(s => ({ ...s, reservation_expiry_days: e.target.value }))}
              required
            />
          </Field>
        </Modal>
      )}

      {/* 3 — Notifications */}
      {activeModal === "notifications" && (
        <Modal
          title="🔔 Notification Alerts"
          onClose={closeModal}
          onSubmit={handleSaveNotifications}
          saving={saving}
          submitLabel="Save Preferences"
        >
          <Toggle
            id="overdueAlerts"
            label="Overdue Book Email Alerts"
            hint="Send automatic email reminders when a book becomes overdue"
            checked={settings.email_overdue_alerts === "true"}
            onChange={e => setSettings(s => ({
              ...s, email_overdue_alerts: e.target.checked ? "true" : "false"
            }))}
          />
          <Toggle
            id="fineAlerts"
            label="Fine Generation Notifications"
            hint="Notify members by email when a fine is imposed on return"
            checked={settings.email_fine_alerts === "true"}
            onChange={e => setSettings(s => ({
              ...s, email_fine_alerts: e.target.checked ? "true" : "false"
            }))}
          />
        </Modal>
      )}

      {/* 4 — Appearance */}
      {activeModal === "appearance" && (
        <Modal
          title="🎨 Appearance"
          onClose={closeModal}
          onSubmit={handleSaveAppearance}
          submitLabel="Apply Theme"
        >
          <Field label="Dashboard Theme">
            <select
              className="form-control"
              value={theme}
              onChange={e => setTheme(e.target.value)}
            >
              <option value="Light Mode">☀️  Light Mode</option>
              <option value="Dark Mode">🌙  Dark Mode</option>
            </select>
          </Field>
        </Modal>
      )}

      {/* 5 — Security */}
      {activeModal === "security" && (
        <Modal
          title="🔐 Security Settings"
          onClose={closeModal}
          onSubmit={handleSaveSecurity}
          saving={saving}
          submitLabel="Update Password"
        >
          <Field label="Current Password">
            <input
              className="form-control"
              type="password"
              autoComplete="current-password"
              value={pwdData.currentPassword}
              onChange={e => setPwdData(p => ({ ...p, currentPassword: e.target.value }))}
              required
            />
          </Field>
          <Field label="New Password">
            <input
              className="form-control"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={pwdData.newPassword}
              onChange={e => setPwdData(p => ({ ...p, newPassword: e.target.value }))}
              required
            />
          </Field>
          <Field label="Confirm New Password">
            <input
              className="form-control"
              type="password"
              autoComplete="new-password"
              value={pwdData.confirmPassword}
              onChange={e => setPwdData(p => ({ ...p, confirmPassword: e.target.value }))}
              required
            />
          </Field>
        </Modal>
      )}

      {/* 6 — System Preferences */}
      {activeModal === "preferences" && (
        <Modal
          title="⚙️ System Preferences"
          onClose={closeModal}
          onSubmit={handleSavePreferences}
          saving={saving}
          submitLabel="Save Preferences"
        >
          <Field label="System Currency">
            <select
              className="form-control"
              value={settings.system_currency}
              onChange={e => setSettings(s => ({ ...s, system_currency: e.target.value }))}
            >
              <option value="PKR">🇵🇰 PKR — Pakistani Rupee</option>
              <option value="USD">🇺🇸 USD — US Dollar</option>
              <option value="EUR">🇪🇺 EUR — Euro</option>
              <option value="GBP">🇬🇧 GBP — British Pound</option>
            </select>
          </Field>
          <Toggle
            id="maintMode"
            label="Maintenance Mode"
            hint="When enabled, members cannot borrow books or make reservations"
            checked={settings.maintenance_mode === "true"}
            onChange={e => setSettings(s => ({
              ...s, maintenance_mode: e.target.checked ? "true" : "false"
            }))}
          />
          <div className="settings-info-box">
            <span className="settings-info-icon">ℹ️</span>
            <span>
              Currency affects fine display across the system.
              Loan rules and reservation holds take effect on the <strong>next</strong> transaction or reservation request.
            </span>
          </div>
        </Modal>
      )}
    </section>
  );
}
