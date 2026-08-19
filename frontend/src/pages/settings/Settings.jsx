import { useState, useEffect, useCallback } from "react";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import PageHeader from "../../layouts/PageHeader";
import settingsService from "../../services/settingsService";
import useAuth from "../../hooks/useAuth";
import { getProfileImageUrl } from "../../utils/profileImage";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import "./Settings.css";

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
// REUSABLE MODAL
// ======================================================

function Modal({
  title,
  onClose,
  onSubmit,
  saving,
  children,
  submitLabel = "Save Changes",
  readOnly = false,
}) {
  const handleOverlayClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="modal-overlay"
      onMouseDown={handleOverlayClick}
    >
      <div
        className="modal-container"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h3>{title}</h3>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        <form
          onSubmit={
            readOnly
              ? (event) => event.preventDefault()
              : onSubmit
          }
        >
          <div className="modal-body">
            {children}
          </div>

          <div className="modal-footer">
            {readOnly ? (
              <Button
                type="button"
                variant="secondary"
                onClick={onClose}
              >
                Close
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={onClose}
                >
                  Cancel
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={saving}
                >
                  {saving ? "Saving…" : submitLabel}
                </Button>
              </>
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
  disabled = false,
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
        disabled={disabled}
      />
    </div>
  );
}

// ======================================================
// MAIN SETTINGS COMPONENT
// ======================================================

export default function Settings() {
  const { user, setUser } = useAuth();

  // ====================================================
  // ROLE
  // ====================================================

  const isAdmin = user?.role === "Admin";

  // ====================================================
  // GLOBAL LIBRARY SETTINGS
  // ====================================================

  const [settings, setSettings] = useState({
    max_borrow_limit: "5",
    loan_period_days: "14",
    daily_fine_rate: "50",
    reservation_expiry_days: "3",
    system_currency: "PKR",
    maintenance_mode: "false",
  });

  // ====================================================
  // PERSONAL NOTIFICATION PREFERENCES
  // ====================================================

  const [notificationPreferences, setNotificationPreferences] =
    useState({
      email_overdue_alerts: true,
      email_fine_alerts: true,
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

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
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
      ] = await Promise.all([
        settingsService.getSettings(),
        settingsService.getProfile(),
      ]);

      // ----------------------------------------------
      // GLOBAL SETTINGS
      // ----------------------------------------------

      if (settingsResponse?.settings) {
        setSettings((previous) => ({
          ...previous,
          ...settingsResponse.settings,
        }));
      }

      // ----------------------------------------------
      // PROFILE
      // ----------------------------------------------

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

      // ----------------------------------------------
      // NOTIFICATIONS
      // ----------------------------------------------

      try {
        const notificationResponse =
          await settingsService.getNotificationPreferences();

        if (notificationResponse?.preferences) {
          setNotificationPreferences({
            email_overdue_alerts: Boolean(
              notificationResponse.preferences
                .email_overdue_alerts
            ),
            email_fine_alerts: Boolean(
              notificationResponse.preferences
                .email_fine_alerts
            ),
          });
        }
      } catch (notificationError) {
        console.error(
          "Notification preferences load error:",
          notificationError
        );
      }
    } catch (error) {
      console.error(
        "Settings load error:",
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
      localStorage.getItem("app_theme") ||
      "Light Mode";

    applyTheme(savedTheme);

    loadData();
  }, [loadData]);

  // ====================================================
  // THEME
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
  // NOTIFICATION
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
  // OPEN MODAL
  // ====================================================

  function handleOpenModal(modalKey) {
    console.log("Opening settings modal:", modalKey);

    setActiveModal(modalKey);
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

    setShowPasswords({
      current: false,
      new: false,
      confirm: false,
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
        await settingsService.updateProfile(
          profile
        );

      let uploadedImagePath =
        profile.profile_image;

      // ----------------------------------------------
      // PROFILE IMAGE
      // ----------------------------------------------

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

      // ----------------------------------------------
      // UPDATE AUTH USER
      // ----------------------------------------------

      if (user) {
        const updatedUser = {
          ...user,

          username:
            response?.profile?.username ||
            profile.username,

          full_name: profile.full_name,

          email: profile.email,

          phone: profile.phone,

          address: profile.address,

          profile_image: uploadedImagePath,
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
        selectedImage
          ? "Profile and picture updated successfully!"
          : "Profile updated successfully!"
      );

      closeModal();

      loadData();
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
  // SAVE LIBRARY RULES
  // ====================================================

  async function handleSaveRules(event) {
    event.preventDefault();

    if (!isAdmin) {
      notify(
        "Library rules can only be changed by an administrator.",
        "error"
      );

      return;
    }

    const payload = {
      max_borrow_limit:
        settings.max_borrow_limit,

      loan_period_days:
        settings.loan_period_days,

      daily_fine_rate:
        settings.daily_fine_rate,

      reservation_expiry_days:
        settings.reservation_expiry_days,
    };

    setSaving(true);

    try {
      await settingsService.updateSettings(
        payload
      );

      notify(
        "Library rules saved successfully!"
      );

      closeModal();

      loadData();
    } catch (error) {
      console.error(
        "Rules update error:",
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
  // SAVE NOTIFICATIONS
  // ====================================================

  async function handleSaveNotifications(event) {
    event.preventDefault();

    setSaving(true);

    try {
      await settingsService.updateNotificationPreferences(
        notificationPreferences
      );

      notify(
        "Notification preferences saved successfully!"
      );

      closeModal();

      loadData();
    } catch (error) {
      console.error(
        "Notification preferences update error:",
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
  // SAVE APPEARANCE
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
  // SAVE SECURITY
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
  // SAVE SYSTEM PREFERENCES
  // ====================================================

  async function handleSavePreferences(event) {
    event.preventDefault();

    if (!isAdmin) {
      notify(
        "System preferences are available only to administrators.",
        "error"
      );

      return;
    }

    setSaving(true);

    try {
      await settingsService.updateSettings({
        system_currency:
          settings.system_currency,

        maintenance_mode:
          settings.maintenance_mode,
      });

      notify(
        "System preferences saved successfully!"
      );

      closeModal();

      loadData();
    } catch (error) {
      console.error(
        "Preferences update error:",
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
      title: "Account & Profile",
      description:
        "Manage your profile information and account details.",
      status:
        profile.full_name ||
        profile.username ||
        "Active",
      action: "Edit Profile",
    },

    {
      key: "rules",
      icon: "📃",
      title: "Library Rules",
      description: isAdmin
        ? "Configure borrowing limits, loan periods, fine policies, and circulation rules."
        : "View the borrowing limits, loan periods, fine policies, and circulation rules configured by the administrator.",
      status:
        `Limit: ${settings.max_borrow_limit} | ` +
        `${settings.daily_fine_rate} ${settings.system_currency}/day`,
      action: isAdmin
        ? "Manage Rules"
        : "View Rules",
    },

    {
      key: "notifications",
      icon: "🔔",
      title: "Notifications",
      description:
        "Manage your personal notification preferences for important library alerts and reminders.",
      status:
        notificationPreferences.email_overdue_alerts
          ? "Enabled"
          : "Disabled",
      action: "Manage Alerts",
    },

    {
      key: "appearance",
      icon: "🎨",
      title: "Appearance",
      description:
        "Customize the visual theme of your LibNexa workspace.",
      status: theme,
      action: "Customize",
    },

    {
      key: "security",
      icon: "🔐",
      title: "Security",
      description:
        "Manage your password and protect your account.",
      status: "Protected",
      action: "Security Settings",
    },

    ...(isAdmin
      ? [
          {
            key: "preferences",
            icon: "🖥️",
            title: "System Preferences",
            description:
              "Manage system-level library preferences and administrative settings.",
            status:
              settings.maintenance_mode === "true"
                ? "Maintenance"
                : settings.system_currency,
            action: "Configure",
          },
        ]
      : []),
  ];

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <section className="resource-page">

      <PageHeader
        title="Settings"
        description={
          isAdmin
            ? "Manage account preferences, library configuration, and system controls."
            : "Manage your librarian account, personal preferences, and view library policies."
        }
      />

      <Notification msg={notification} />

      {/* ==================================================
          SETTINGS CARDS
      ================================================== */}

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

                <h2>{card.title}</h2>

                <span className="settings-status">
                  {card.status}
                </span>

              </div>

              <p>{card.description}</p>

              <Button
                type="button"
                variant="primary"
                disabled={loading}
                onClick={() =>
                  handleOpenModal(card.key)
                }
              >
                {card.action}
              </Button>

            </div>
          </Card>
        ))}

      </div>

      {/* ==================================================
          ACCOUNT & PROFILE
      ================================================== */}

      {activeModal === "account" && (
        <Modal
          title="👤 Account & Profile"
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
                    event.target.files?.[0] ||
                    null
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
              placeholder="e.g. John Smith"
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
              placeholder="e.g. admin@library.com"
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
              placeholder="e.g. 0300-1234567"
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
              placeholder="e.g. 123 Library Road, Lahore"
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
          LIBRARY RULES
      ================================================== */}

      {activeModal === "rules" && (
        <Modal
          title="📃 Library Rules"
          onClose={closeModal}
          onSubmit={handleSaveRules}
          saving={saving}
          submitLabel="Save Rules"
          readOnly={!isAdmin}
        >

          {!isAdmin && (
            <div className="settings-info-box">

              <span className="settings-info-icon">
                ℹ️
              </span>

              <span>
                These rules are configured by the
                <strong>
                  {" "}Library Administrator
                </strong>.
                You can view the current policies,
                but you cannot modify them.
              </span>

            </div>
          )}

          <Field label="Max Books per Member">
            <input
              className="form-control"
              type="number"
              min="1"
              max="50"
              value={
                settings.max_borrow_limit
              }
              onChange={(event) =>
                setSettings((previous) => ({
                  ...previous,
                  max_borrow_limit:
                    event.target.value,
                }))
              }
              disabled={!isAdmin}
              required
            />
          </Field>

          <Field label="Standard Loan Period (Days)">
            <input
              className="form-control"
              type="number"
              min="1"
              max="365"
              value={
                settings.loan_period_days
              }
              onChange={(event) =>
                setSettings((previous) => ({
                  ...previous,
                  loan_period_days:
                    event.target.value,
                }))
              }
              disabled={!isAdmin}
              required
            />
          </Field>

          <Field
            label={`Daily Overdue Fine Rate (${settings.system_currency})`}
          >
            <input
              className="form-control"
              type="number"
              min="0"
              step="1"
              value={
                settings.daily_fine_rate
              }
              onChange={(event) =>
                setSettings((previous) => ({
                  ...previous,
                  daily_fine_rate:
                    event.target.value,
                }))
              }
              disabled={!isAdmin}
              required
            />
          </Field>

          <Field label="Reservation Expiry / Hold Period (Days)">
            <input
              className="form-control"
              type="number"
              min="1"
              max="30"
              value={
                settings.reservation_expiry_days
              }
              onChange={(event) =>
                setSettings((previous) => ({
                  ...previous,
                  reservation_expiry_days:
                    event.target.value,
                }))
              }
              disabled={!isAdmin}
              required
            />
          </Field>

        </Modal>
      )}

      {/* ==================================================
          NOTIFICATIONS
      ================================================== */}

      {activeModal === "notifications" && (
        <Modal
          title="🔔 Notification Preferences"
          onClose={closeModal}
          onSubmit={
            handleSaveNotifications
          }
          saving={saving}
          submitLabel="Save Preferences"
        >

          <Toggle
            id="overdueAlerts"
            label="Overdue Book Email Alerts"
            hint="Receive automatic email reminders when a book becomes overdue."
            checked={
              notificationPreferences
                .email_overdue_alerts
            }
            onChange={(event) =>
              setNotificationPreferences(
                (previous) => ({
                  ...previous,
                  email_overdue_alerts:
                    event.target.checked,
                })
              )
            }
          />

          <Toggle
            id="fineAlerts"
            label="Fine Generation Notifications"
            hint="Receive email notifications when a fine is generated."
            checked={
              notificationPreferences
                .email_fine_alerts
            }
            onChange={(event) =>
              setNotificationPreferences(
                (previous) => ({
                  ...previous,
                  email_fine_alerts:
                    event.target.checked,
                })
              )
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
          onSubmit={
            handleSaveAppearance
          }
          submitLabel="Apply Theme"
        >

          <Field label="Dashboard Theme">

            <select
              className="form-control"
              value={theme}
              onChange={(event) =>
                setTheme(
                  event.target.value
                )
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
          onSubmit={
            handleSaveSecurity
          }
          saving={saving}
          submitLabel="Update Password"
        >

          <Field label="Current Password">

            <div className="password-input-wrapper">

              <input
                className="form-control password-input"
                type={
                  showPasswords.current
                    ? "text"
                    : "password"
                }
                autoComplete="current-password"
                value={
                  pwdData.currentPassword
                }
                onChange={(event) =>
                  setPwdData(
                    (previous) => ({
                      ...previous,
                      currentPassword:
                        event.target.value,
                    })
                  )
                }
                required
              />

              <button
                type="button"
                className="password-toggle-btn"
                onClick={() =>
                  setShowPasswords(
                    (previous) => ({
                      ...previous,
                      current:
                        !previous.current,
                    })
                  )
                }
                aria-label={
                  showPasswords.current
                    ? "Hide current password"
                    : "Show current password"
                }
                title={
                  showPasswords.current
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPasswords.current ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>

            </div>

          </Field>

          <Field label="New Password">

            <div className="password-input-wrapper">

              <input
                className="form-control password-input"
                type={
                  showPasswords.new
                    ? "text"
                    : "password"
                }
                autoComplete="new-password"
                placeholder="At least 6 characters"
                value={
                  pwdData.newPassword
                }
                onChange={(event) =>
                  setPwdData(
                    (previous) => ({
                      ...previous,
                      newPassword:
                        event.target.value,
                    })
                  )
                }
                required
              />

              <button
                type="button"
                className="password-toggle-btn"
                onClick={() =>
                  setShowPasswords(
                    (previous) => ({
                      ...previous,
                      new:
                        !previous.new,
                    })
                  )
                }
                aria-label={
                  showPasswords.new
                    ? "Hide new password"
                    : "Show new password"
                }
                title={
                  showPasswords.new
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPasswords.new ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>

            </div>

          </Field>

          <Field label="Confirm New Password">

            <div className="password-input-wrapper">

              <input
                className="form-control password-input"
                type={
                  showPasswords.confirm
                    ? "text"
                    : "password"
                }
                autoComplete="new-password"
                value={
                  pwdData.confirmPassword
                }
                onChange={(event) =>
                  setPwdData(
                    (previous) => ({
                      ...previous,
                      confirmPassword:
                        event.target.value,
                    })
                  )
                }
                required
              />

              <button
                type="button"
                className="password-toggle-btn"
                onClick={() =>
                  setShowPasswords(
                    (previous) => ({
                      ...previous,
                      confirm:
                        !previous.confirm,
                    })
                  )
                }
                aria-label={
                  showPasswords.confirm
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                title={
                  showPasswords.confirm
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPasswords.confirm ? (
                  <FaEyeSlash />
                ) : (
                  <FaEye />
                )}
              </button>

            </div>

          </Field>

        </Modal>
      )}

      {/* ==================================================
          SYSTEM PREFERENCES
      ================================================== */}

      {activeModal === "preferences" &&
        isAdmin && (
          <Modal
            title="🖥️ System Preferences"
            onClose={closeModal}
            onSubmit={
              handleSavePreferences
            }
            saving={saving}
            submitLabel="Save Preferences"
          >

            <Field label="System Currency">

              <select
                className="form-control"
                value={
                  settings.system_currency
                }
                onChange={(event) =>
                  setSettings(
                    (previous) => ({
                      ...previous,
                      system_currency:
                        event.target.value,
                    })
                  )
                }
              >

                <option value="PKR">
                  🇵🇰 PKR — Pakistani Rupee
                </option>

                <option value="USD">
                  🇺🇸 USD — US Dollar
                </option>

                <option value="EUR">
                  🇪🇺 EUR — Euro
                </option>

                <option value="GBP">
                  🇬🇧 GBP — British Pound
                </option>

              </select>

            </Field>

            <Toggle
              id="maintMode"
              label="Maintenance Mode"
              hint="When enabled, members cannot borrow books or make reservations."
              checked={
                settings.maintenance_mode ===
                "true"
              }
              onChange={(event) =>
                setSettings(
                  (previous) => ({
                    ...previous,
                    maintenance_mode:
                      event.target.checked
                        ? "true"
                        : "false",
                  })
                )
              }
            />

            <div className="settings-info-box">

              <span className="settings-info-icon">
                ℹ️
              </span>

              <span>
                Currency affects fine display
                across the system. Loan rules and
                reservation holds take effect on the
                <strong> next </strong>
                transaction or reservation request.
              </span>

            </div>

          </Modal>
        )}

    </section>
  );
}