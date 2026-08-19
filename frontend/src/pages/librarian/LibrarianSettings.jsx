import { useState, useEffect, useCallback } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import PageHeader from "../../layouts/PageHeader";
import settingsService from "../../services/settingsService";
import useAuth from "../../hooks/useAuth";
import { getProfileImageUrl } from "../../utils/profileImage";
import "./LibrarianSettings.css";

// ======================================================
// INLINE NOTIFICATION
// ======================================================

function Notification({ msg }) {
  if (!msg) return null;

  return (
    <div
      className={`settings-message ${
        msg.type === "error" ? "error" : ""
      }`}
    >
      {msg.text}
    </div>
  );
}

// ======================================================
// MODAL
// ======================================================

function Modal({
  title,
  onClose,
  onSubmit,
  saving,
  children,
  submitLabel = "Save Changes",
  hideSubmit = false,
}) {
  return (
    <div
      className="modal-overlay"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="modal-container">

        <div className="modal-header">
          <h3>{title}</h3>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={onSubmit}>

          <div className="modal-body">
            {children}
          </div>

          <div className="modal-footer">

            <Button
              type="button"
              variant="secondary"
              onClick={onClose}
            >
              {hideSubmit ? "Close" : "Cancel"}
            </Button>

            {!hideSubmit && (
              <Button
                type="submit"
                variant="primary"
                disabled={saving}
              >
                {saving ? "Saving..." : submitLabel}
              </Button>
            )}

          </div>

        </form>
      </div>
    </div>
  );
}

// ======================================================
// FORM FIELD
// ======================================================

function Field({ label, children }) {
  return (
    <div className="form-group">
      <label>{label}</label>
      {children}
    </div>
  );
}

// ======================================================
// TOGGLE
// ======================================================

function Toggle({
  id,
  label,
  hint,
  checked,
  onChange,
}) {
  return (
    <div className="form-switch">

      <label htmlFor={id}>
        <strong>{label}</strong>

        {hint && (
          <>
            <br />
            <small>{hint}</small>
          </>
        )}
      </label>

      <input
        id={id}
        type="checkbox"
        className="switch-input"
        checked={checked}
        onChange={onChange}
      />

    </div>
  );
}

// ======================================================
// MAIN COMPONENT
// ======================================================

export default function LibrarianSettings() {

  const { user, setUser } = useAuth();

  // ====================================================
  // GLOBAL LIBRARY SETTINGS
  // These are controlled by Admin.
  // Librarian can only VIEW them.
  // ====================================================

  const [settings, setSettings] = useState({
    max_borrow_limit: "5",
    loan_period_days: "14",
    daily_fine_rate: "50",
    reservation_expiry_days: "3",

    system_currency: "PKR",

    // Personal notification preferences
    email_overdue_alerts: "true",
    email_fine_alerts: "true",
  });

  // ====================================================
  // PROFILE
  // ====================================================

  const [profile, setProfile] = useState({
    username: "",
    full_name: "",
    email: "",
    phone: "",
    address: "",
    profile_image: "",
  });

  const [selectedImage, setSelectedImage] = useState(null);

  // ====================================================
  // APPEARANCE
  // ====================================================

  const [theme, setTheme] = useState(
    localStorage.getItem("app_theme") || "Light Mode"
  );

  // ====================================================
  // UI STATE
  // ====================================================

  const [activeModal, setActiveModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState(null);

  // ====================================================
  // PASSWORD
  // ====================================================

  const [pwdData, setPwdData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // ====================================================
  // LOAD DATA
  // ====================================================

  const loadData = useCallback(async () => {

    setLoading(true);

    try {

      const [
        settingsResponse,
        profileResponse,
        preferencesResponse,
      ] = await Promise.all([
        settingsService.getSettings(),
        settingsService.getProfile(),
        settingsService.getNotificationPreferences(),
      ]);

      // ==================================================
      // GLOBAL LIBRARY SETTINGS
      // READ ONLY
      // ==================================================

      if (settingsResponse?.settings) {

        setSettings((previous) => ({
          ...previous,

          max_borrow_limit:
            settingsResponse.settings.max_borrow_limit ??
            previous.max_borrow_limit,

          loan_period_days:
            settingsResponse.settings.loan_period_days ??
            previous.loan_period_days,

          daily_fine_rate:
            settingsResponse.settings.daily_fine_rate ??
            previous.daily_fine_rate,

          reservation_expiry_days:
            settingsResponse.settings.reservation_expiry_days ??
            previous.reservation_expiry_days,

          system_currency:
            settingsResponse.settings.system_currency ??
            previous.system_currency,
        }));

      }

      // ==================================================
      // PERSONAL NOTIFICATION PREFERENCES
      // ==================================================

      if (preferencesResponse?.preferences) {

        setSettings((previous) => ({
          ...previous,

          email_overdue_alerts:
            preferencesResponse.preferences.email_overdue_alerts
              ? "true"
              : "false",

          email_fine_alerts:
            preferencesResponse.preferences.email_fine_alerts
              ? "true"
              : "false",
        }));

      }

      // ==================================================
      // PROFILE
      // ==================================================

      if (profileResponse?.profile) {

        const p = profileResponse.profile;

        setProfile({
          username: p.username || "",
          full_name: p.full_name || "",
          email: p.email || "",
          phone: p.phone || "",
          address: p.address || "",
          profile_image: p.profile_image || "",
        });

      }

    } catch (error) {

      console.error(
        "Librarian settings load error:",
        error
      );

      notify(
        "Could not load your settings. Please try again.",
        "error"
      );

    } finally {

      setLoading(false);

    }

  }, []);

  // ====================================================
  // INITIAL LOAD
  // ====================================================

  useEffect(() => {

    const savedTheme =
      localStorage.getItem("app_theme") || "Light Mode";

    applyTheme(savedTheme);

    loadData();

  }, [loadData]);

  // ====================================================
  // APPLY THEME
  // ====================================================

  function applyTheme(selectedTheme) {

    if (selectedTheme === "Dark Mode") {

      document.documentElement.classList.add(
        "dark-theme"
      );

    } else {

      document.documentElement.classList.remove(
        "dark-theme"
      );

    }

  }

  // ====================================================
  // NOTIFICATION MESSAGE
  // ====================================================

  function notify(text, type = "success") {

    setNotification({
      text,
      type,
    });

    setTimeout(() => {
      setNotification(null);
    }, 4500);

  }

  // ====================================================
  // ERROR MESSAGE
  // ====================================================

  function errorMsg(error) {

    if (error?.response?.data?.message) {
      return error.response.data.message;
    }

    if (error?.message) {
      return error.message;
    }

    return "An unexpected error occurred. Please try again.";

  }

  // ====================================================
  // CLOSE MODAL
  // ====================================================

  function closeModal() {

    setActiveModal(null);

    setSelectedImage(null);

    setPwdData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });

  }

  // ====================================================
  // PROFILE UPDATE
  // ====================================================

  async function handleSaveProfile(event) {

    event.preventDefault();

    if (!profile.username.trim()) {

      notify(
        "Username cannot be empty.",
        "error"
      );

      return;
    }

    setSaving(true);

    try {

      const response =
        await settingsService.updateProfile(profile);

      let uploadedImagePath =
        profile.profile_image;

      // -----------------------------------------------
      // PROFILE IMAGE
      // -----------------------------------------------

      if (selectedImage) {

        const imageData = new FormData();

        imageData.append(
          "profile_image",
          selectedImage
        );

        const imageResponse =
          await settingsService.uploadProfileImage(
            imageData
          );

        uploadedImagePath =
          imageResponse.profile_image;

      }

      // -----------------------------------------------
      // UPDATE AUTH USER
      // -----------------------------------------------

      if (user) {

        const updatedUser = {
          ...user,

          username:
            response?.profile?.username ||
            profile.username,

          full_name:
            profile.full_name,

          email:
            profile.email,

          phone:
            profile.phone,

          address:
            profile.address,

          profile_image:
            uploadedImagePath,
        };

        localStorage.setItem(
          "user",
          JSON.stringify(updatedUser)
        );

        setUser(updatedUser);

      }

      window.dispatchEvent(
        new Event("profile-updated")
      );

      notify(
        "Profile updated successfully!"
      );

      closeModal();

      await loadData();

    } catch (error) {

      console.error(
        "Profile update error:",
        error.response || error
      );

      notify(
        errorMsg(error),
        "error"
      );

    } finally {

      setSaving(false);

    }

  }

  // ====================================================
  // NOTIFICATION PREFERENCES
  // PERSONAL USER SETTINGS
  // ====================================================

  async function handleSaveNotifications(event) {

    event.preventDefault();

    setSaving(true);

    try {

      await settingsService.updateNotificationPreferences({

        email_overdue_alerts:
          settings.email_overdue_alerts === "true",

        email_fine_alerts:
          settings.email_fine_alerts === "true",

      });

      notify(
        "Notification preferences saved successfully!"
      );

      closeModal();

      await loadData();

    } catch (error) {

      console.error(
        "Notification preference update error:",
        error.response || error
      );

      notify(
        errorMsg(error),
        "error"
      );

    } finally {

      setSaving(false);

    }

  }

  // ====================================================
  // APPEARANCE
  // ====================================================

  function handleSaveAppearance(event) {

    event.preventDefault();

    localStorage.setItem(
      "app_theme",
      theme
    );

    applyTheme(theme);

    notify(
      `Theme switched to ${theme}!`
    );

    closeModal();

  }

  // ====================================================
  // SECURITY
  // ====================================================

  async function handleSaveSecurity(event) {

    event.preventDefault();

    if (!pwdData.currentPassword) {

      notify(
        "Current password is required.",
        "error"
      );

      return;
    }

    if (pwdData.newPassword.length < 6) {

      notify(
        "New password must be at least 6 characters.",
        "error"
      );

      return;
    }

    if (
      pwdData.newPassword !==
      pwdData.confirmPassword
    ) {

      notify(
        "New passwords do not match.",
        "error"
      );

      return;
    }

    setSaving(true);

    try {

      await settingsService.changePassword({

        currentPassword:
          pwdData.currentPassword,

        newPassword:
          pwdData.newPassword,

      });

      notify(
        "Password updated successfully!"
      );

      closeModal();

    } catch (error) {

      console.error(
        "Password change error:",
        error.response || error
      );

      notify(
        errorMsg(error),
        "error"
      );

    } finally {

      setSaving(false);

    }

  }

  // ====================================================
  // SETTINGS CARDS
  // ====================================================

  const cards = [

    {
      key: "account",
      icon: "👤",
      title: "Profile & Account",
      description:
        "Manage your librarian profile information and account details.",
      status:
        profile.full_name ||
        profile.username ||
        "Active",
      action: "Edit Profile",
    },

    {
      key: "rules",
      icon: "📚",
      title: "Library Rules",
      description:
        "View borrowing and circulation policies configured by the Library Administrator.",
      status:
        `${settings.max_borrow_limit} books | ` +
        `${settings.daily_fine_rate} ${settings.system_currency}/day`,
      action: "View Rules",
    },

    {
      key: "notifications",
      icon: "🔔",
      title: "Notifications",
      description:
        "Manage your personal notification preferences for important library alerts.",
      status:
        settings.email_overdue_alerts === "true" ||
        settings.email_fine_alerts === "true"
          ? "Enabled"
          : "Disabled",
      action: "Manage Alerts",
    },

    {
      key: "appearance",
      icon: "🎨",
      title: "Appearance",
      description:
        "Customize the visual theme of your LibNexa librarian workspace.",
      status: theme,
      action: "Customize",
    },

    {
      key: "security",
      icon: "🔐",
      title: "Security",
      description:
        "Manage your password and protect your librarian account.",
      status: "Protected",
      action: "Security Settings",
    },

  ];

  // ====================================================
  // RENDER
  // ====================================================

  return (

    <section className="resource-page">

      <PageHeader
        title="Settings"
        description="Manage your librarian account, preferences, and workspace."
      />

      <Notification msg={notification} />

      <div className="settings-grid">

        {cards.map((card) => (

          <Card
            className="settings-card"
            key={card.key}
          >

            <div className="settings-icon">
              {card.icon}
            </div>

            <div className="settings-content">

              <div className="settings-header">

                <h2>
                  {card.title}
                </h2>

                <span className="settings-status">
                  {card.status}
                </span>

              </div>

              <p>
                {card.description}
              </p>

              <Button
                variant="primary"
                onClick={() =>
                  setActiveModal(card.key)
                }
                disabled={loading}
              >
                {card.action}
              </Button>

            </div>

          </Card>

        ))}

      </div>

      {/* ==================================================
          PROFILE & ACCOUNT
      ================================================== */}

      {activeModal === "account" && (

        <Modal
          title="👤 Profile & Account"
          onClose={closeModal}
          onSubmit={handleSaveProfile}
          saving={saving}
        >

          <div className="profile-picture-picker">

            {selectedImage ||
            profile.profile_image ? (

              <img
                src={
                  selectedImage
                    ? URL.createObjectURL(
                        selectedImage
                      )
                    : getProfileImageUrl(
                        profile.profile_image
                      )
                }
                alt="Profile preview"
                className="profile-picture-preview"
              />

            ) : (

              <div className="profile-picture-placeholder">
                Photo
              </div>

            )}

            <label className="profile-picture-upload">

              Upload picture

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  setSelectedImage(
                    event.target.files?.[0] || null
                  )
                }
              />

            </label>

          </div>

          <Field label="Username">

            <input
              className="form-control"
              type="text"
              value={profile.username}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  username:
                    event.target.value,
                }))
              }
              required
            />

          </Field>

          <Field label="Full Name">

            <input
              className="form-control"
              type="text"
              value={profile.full_name}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  full_name:
                    event.target.value,
                }))
              }
            />

          </Field>

          <Field label="Email Address">

            <input
              className="form-control"
              type="email"
              value={profile.email}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  email:
                    event.target.value,
                }))
              }
            />

          </Field>

          <Field label="Phone Number">

            <input
              className="form-control"
              type="text"
              value={profile.phone}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  phone:
                    event.target.value,
                }))
              }
            />

          </Field>

          <Field label="Address">

            <input
              className="form-control"
              type="text"
              value={profile.address}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  address:
                    event.target.value,
                }))
              }
            />

          </Field>

        </Modal>

      )}

      {/* ==================================================
          LIBRARY RULES — READ ONLY
      ================================================== */}

      {activeModal === "rules" && (

        <Modal
          title="📚 Library Rules"
          onClose={closeModal}
          onSubmit={(event) => {
            event.preventDefault();
            closeModal();
          }}
          hideSubmit
        >

          <div className="rules-readonly-notice">

            <span>ℹ️</span>

            <p>
              These rules are configured by the
              <strong> Library Administrator</strong>.
              Librarians can view the current policies
              but cannot modify them.
            </p>

          </div>

          <div className="readonly-rule">

            <div>

              <span>
                Maximum Books per Member
              </span>

              <small>
                Maximum number of books a member
                can borrow at one time.
              </small>

            </div>

            <strong>
              {settings.max_borrow_limit} books
            </strong>

          </div>

          <div className="readonly-rule">

            <div>

              <span>
                Standard Loan Period
              </span>

              <small>
                Standard borrowing period for
                issued books.
              </small>

            </div>

            <strong>
              {settings.loan_period_days} days
            </strong>

          </div>

          <div className="readonly-rule">

            <div>

              <span>
                Daily Overdue Fine
              </span>

              <small>
                Fine charged for each overdue day.
              </small>

            </div>

            <strong>
              {settings.system_currency}{" "}
              {settings.daily_fine_rate} / day
            </strong>

          </div>

          <div className="readonly-rule">

            <div>

              <span>
                Reservation Expiry
              </span>

              <small>
                Duration before a pending reservation
                automatically expires.
              </small>

            </div>

            <strong>
              {settings.reservation_expiry_days} days
            </strong>

          </div>

        </Modal>

      )}

      {/* ==================================================
          PERSONAL NOTIFICATIONS
      ================================================== */}

      {activeModal === "notifications" && (

        <Modal
          title="🔔 Notification Preferences"
          onClose={closeModal}
          onSubmit={handleSaveNotifications}
          saving={saving}
          submitLabel="Save Preferences"
        >

          <div className="settings-info-box">

            <span className="settings-info-icon">
              ℹ️
            </span>

            <span>
              These notification settings apply only to
              your librarian account. They do not change
              the library-wide settings configured by the
              Administrator.
            </span>

          </div>

          <Toggle
            id="overdueAlerts"
            label="Overdue Book Alerts"
            hint="Receive alerts when books become overdue."
            checked={
              settings.email_overdue_alerts ===
              "true"
            }
            onChange={(event) =>
              setSettings((previous) => ({
                ...previous,

                email_overdue_alerts:
                  event.target.checked
                    ? "true"
                    : "false",
              }))
            }
          />

          <Toggle
            id="fineAlerts"
            label="Fine Notifications"
            hint="Receive notifications when fines are generated."
            checked={
              settings.email_fine_alerts ===
              "true"
            }
            onChange={(event) =>
              setSettings((previous) => ({
                ...previous,

                email_fine_alerts:
                  event.target.checked
                    ? "true"
                    : "false",
              }))
            }
          />

        </Modal>

      )}

      {/* ==================================================
          APPEARANCE
      ================================================== */}

      {activeModal === "appearance" && (

        <Modal
          title="🎨 Appearance"
          onClose={closeModal}
          onSubmit={handleSaveAppearance}
          submitLabel="Apply Theme"
        >

          <Field label="Workspace Theme">

            <select
              className="form-control"
              value={theme}
              onChange={(event) =>
                setTheme(event.target.value)
              }
            >

              <option value="Light Mode">
                ☀️ Light Mode
              </option>

              <option value="Dark Mode">
                🌙 Dark Mode
              </option>

            </select>

          </Field>

        </Modal>

      )}

      {/* ==================================================
          SECURITY
      ================================================== */}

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
              value={
                pwdData.currentPassword
              }
              onChange={(event) =>
                setPwdData((previous) => ({
                  ...previous,

                  currentPassword:
                    event.target.value,
                }))
              }
              required
            />

          </Field>

          <Field label="New Password">

            <input
              className="form-control"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={
                pwdData.newPassword
              }
              onChange={(event) =>
                setPwdData((previous) => ({
                  ...previous,

                  newPassword:
                    event.target.value,
                }))
              }
              required
            />

          </Field>

          <Field label="Confirm New Password">

            <input
              className="form-control"
              type="password"
              autoComplete="new-password"
              value={
                pwdData.confirmPassword
              }
              onChange={(event) =>
                setPwdData((previous) => ({
                  ...previous,

                  confirmPassword:
                    event.target.value,
                }))
              }
              required
            />

          </Field>

        </Modal>

      )}

    </section>

  );

}