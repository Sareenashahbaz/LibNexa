// Application top navigation layout component.
import { useEffect, useState } from "react";
import "./TopNavbar.css";
import {
  FaBell,
  FaUserCircle,
  FaTimes,
} from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useMemberProfile from "../hooks/useMemberProfile";
import { getProfileImageUrl } from "../utils/profileImage";
import settingsService from "../services/settingsService";
import notificationService from "../services/notificationService";

const titles = {
  // Admin
  "/dashboard": "Dashboard",
  "/books": "Books",
  "/members": "Members",
  "/transactions": "Transactions",
  "/reservations": "Reservations",
  "/fines": "Fines",
  "/inquiries": "Contact Inquiries",
  "/contact-inquiries": "Contact Inquiries",
  "/reports": "Reports",
  "/intelligence": "Intelligence",
  "/settings": "Settings",

  // Librarian
  "/librarian/dashboard": "Dashboard",
  "/librarian/books": "Books",
  "/librarian/members": "Members",
  "/librarian/transactions": "Transactions",
  "/librarian/reservations": "Reservations",
  "/librarian/fines": "Fines",
  "/librarian/inquiries": "Contact Inquiries",
  "/librarian/contact-inquiries": "Contact Inquiries",
  "/librarian/settings": "Settings",

  // Member
  "/member/dashboard": "Dashboard",
  "/member/books": "Search Books",
  "/member/borrowed": "My Borrowed Books",
  "/member/reservations": "My Reservations",
  "/member/fines": "My Fines",
  "/member/payments": "Payment History",
  "/member/profile": "Profile & Settings",
  "/member/help": "Contact / Need Help",
  "/member/contact": "Contact / Need Help",
};

function TopNavbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { profile } = useMemberProfile();

  const [staffProfile, setStaffProfile] = useState(null);
  const [imageError, setImageError] = useState(false);

  const [notifications, setNotifications] = useState([]);

  const [notificationsOpen, setNotificationsOpen] =
    useState(false);

  /*
   * IDs of notifications dismissed by the current user.
   *
   * These are stored separately for each user so Admin,
   * Librarian, and Member notifications do not interfere
   * with each other.
   */
  const [dismissedNotifications, setDismissedNotifications] =
    useState(() => {
      if (!user?.user_id) {
        return [];
      }

      try {
        const stored = localStorage.getItem(
          `dismissed_notifications_${user.user_id}`
        );

        return stored
          ? JSON.parse(stored)
          : [];
      } catch (error) {
        console.error(
          "Unable to load dismissed notifications:",
          error
        );

        return [];
      }
    });

  const isMember = user?.role === "Member";
  const isLibrarian = user?.role === "Librarian";
  const isAdmin = user?.role === "Admin";

  const activeProfile = isMember
    ? profile
    : staffProfile || user;

  /*
   * Load staff profile for Admin and Librarian.
   */
  useEffect(() => {
    if (!user || isMember) return undefined;

    let active = true;

    const loadProfile = async () => {
      try {
        const response =
          await settingsService.getProfile();

        if (active) {
          setStaffProfile(response.profile);
        }
      } catch (error) {
        console.error(
          "Unable to load staff profile:",
          error
        );
      }
    };

    loadProfile();

    window.addEventListener(
      "profile-updated",
      loadProfile
    );

    return () => {
      active = false;

      window.removeEventListener(
        "profile-updated",
        loadProfile
      );
    };
  }, [isMember, user?.user_id]);

  /*
   * Load notifications for authenticated users.
   */
  useEffect(() => {
    if (!user) return undefined;

    let active = true;

    const loadNotifications = async () => {
      try {
        const response =
          await notificationService.getAll();

        if (active) {
          const serverNotifications =
            response.notifications || [];

          /*
           * Remove notifications that the user has
           * already dismissed locally.
           */
          const visibleNotifications =
            serverNotifications.filter(
              (item, index) => {
                const notificationId =
                  getNotificationId(
                    item,
                    index
                  );

                return !dismissedNotifications.includes(
                  notificationId
                );
              }
            );

          setNotifications(
            visibleNotifications
          );
        }
      } catch (error) {
        console.error(
          "Unable to load notifications:",
          error
        );
      }
    };

    loadNotifications();

    const timer =
      window.setInterval(
        loadNotifications,
        60000
      );

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [
    user?.user_id,
    dismissedNotifications,
  ]);

  /*
   * Build a stable local identifier for each notification.
   *
   * If the backend already provides an ID, use it.
   * Otherwise create one from the notification data.
   */
  function getNotificationId(
    item,
    index
  ) {
    return (
      item.id ||
      item.notification_id ||
      item.alert_id ||
      `${item.type || "notification"}-${item.message || ""}-${item.link || ""}-${index}`
    );
  }

  /*
   * Dismiss a notification.
   *
   * Important:
   * stopPropagation() is handled by the button itself,
   * so clicking X never triggers the parent navigation.
   */
  function dismissNotification(
    item,
    index
  ) {
    const notificationId =
      getNotificationId(item, index);

    setNotifications((previous) =>
      previous.filter(
        (_, currentIndex) =>
          getNotificationId(
            item,
            index
          ) !== notificationId ||
          currentIndex !== index
      )
    );

    setDismissedNotifications(
      (previous) => {
        if (
          previous.includes(
            notificationId
          )
        ) {
          return previous;
        }

        const updated = [
          ...previous,
          notificationId,
        ];

        try {
          localStorage.setItem(
            `dismissed_notifications_${user?.user_id}`,
            JSON.stringify(updated)
          );
        } catch (error) {
          console.error(
            "Unable to save dismissed notification:",
            error
          );
        }

        return updated;
      }
    );
  }

  /*
   * Open notification destination.
   */
  function handleNotificationClick(item) {
    setNotificationsOpen(false);

    if (!item.link) {
      return;
    }

    let targetLink = item.link;

    // =====================================================
    // LIBRARIAN ROUTE MAPPING
    // =====================================================

    if (isLibrarian) {
      const librarianRoutes = {
        "/dashboard": "/librarian/dashboard",
        "/books": "/librarian/books",
        "/members": "/librarian/members",
        "/transactions": "/librarian/transactions",
        "/reservations": "/librarian/reservations",
        "/fines": "/librarian/fines",
        "/inquiries": "/librarian/inquiries",
        "/contact-inquiries": "/librarian/inquiries",
        "/librarian/inquiries": "/librarian/inquiries",
        "/librarian/contact-inquiries":
          "/librarian/inquiries",
        "/settings": "/librarian/settings",
      };

      targetLink =
        librarianRoutes[item.link] || item.link;
    }

    if (isMember) {
      const memberRoutes = {
        "/member/dashboard": "/member/dashboard",
        "/member/books": "/member/books",
        "/member/borrowed": "/member/borrowed",
        "/member/reservations": "/member/reservations",
        "/member/fines": "/member/fines",
        "/member/payments": "/member/payments",
        "/member/profile": "/member/profile",
        "/member/help": "/member/help",
        "/member/contact": "/member/contact",
      };

      targetLink =
        memberRoutes[item.link] || item.link;
    }

    navigate(targetLink);
  }

  /*
   * Open the role-specific profile/settings destination.
   *
   * Admin:
   * Settings page
   *
   * Librarian:
   * Librarian Settings page
   *
   * Member:
   * Member Profile page
   */
  function handleProfileClick() {
    if (isAdmin) {
      navigate("/settings");
      return;
    }

    if (isLibrarian) {
      navigate("/librarian/settings");
      return;
    }

    if (isMember) {
      navigate("/member/profile");
    }
  }

  const profileImageUrl = isMember
    ? getProfileImageUrl(
        profile?.profile_image
      )
    : getProfileImageUrl(
        activeProfile?.profile_image
      );

  useEffect(() => {
    setImageError(false);
  }, [profileImageUrl]);

  const displayName = isMember
    ? profile?.full_name ||
      user?.username ||
      "Account"
    : activeProfile?.full_name ||
      activeProfile?.username ||
      user?.username ||
      "Account";

  const displaySubtitle = isMember
    ? profile?.email ||
      user?.role ||
      "Member"
    : activeProfile?.email ||
      user?.role ||
      "Library staff";

  /*
   * Role-specific workspace label.
   */
  const workspaceLabel = isMember
    ? "Member workspace"
    : isLibrarian
      ? "Librarian workspace"
      : isAdmin
        ? "Admin workspace"
        : "Library workspace";

  return (
    <header className="top-navbar">

      <div className="navbar-left">

        <p className="navbar-kicker">
          {workspaceLabel}
        </p>

        <h1>
          {titles[pathname] || "Library"}
        </h1>

      </div>

      <div className="navbar-right">

        {/* ==================================================
            NOTIFICATIONS
        ================================================== */}

        <div className="notification-menu">

          <button
            className="notification-btn"
            type="button"
            aria-label="Open notifications"
            onClick={() =>
              setNotificationsOpen(
                (open) => !open
              )
            }
          >
            <FaBell />

            {notifications.length > 0 && (
              <span className="notification-badge">
                {notifications.length > 9
                  ? "9+"
                  : notifications.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="notification-panel">

              <div className="notification-panel__header">

                <span>
                  Notifications
                </span>

                {notifications.length > 0 && (
                  <span className="notification-panel__count">
                    {notifications.length}
                  </span>
                )}

              </div>

              {notifications.length ? (

                notifications.map(
                  (item, index) => (

                    <div
                      className="notification-panel__item"
                      key={getNotificationId(
                        item,
                        index
                      )}
                    >

                      {/* Notification message */}

                      <button
                        type="button"
                        className="notification-panel__message"
                        onClick={() =>
                          handleNotificationClick(
                            item
                          )
                        }
                      >
                        {item.message}
                      </button>

                      {/* Close / dismiss button */}

                      <button
                        type="button"
                        className="notification-panel__close"
                        aria-label="Dismiss notification"
                        title="Dismiss notification"
                        onClick={(event) => {
                          event.stopPropagation();

                          dismissNotification(
                            item,
                            index
                          );
                        }}
                      >
                        <FaTimes />
                      </button>

                    </div>

                  )
                )

              ) : (

                <p className="notification-panel__empty">
                  You are all caught up.
                </p>

              )}

            </div>
          )}

        </div>

        {/* ==================================================
            PROFILE
        ================================================== */}

        <div
          className="profile-box"
          role="button"
          tabIndex={0}
          aria-label={
            isMember
              ? "Open profile"
              : "Open account and profile settings"
          }
          onClick={handleProfileClick}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" ||
              event.key === " "
            ) {
              event.preventDefault();
              handleProfileClick();
            }
          }}
        >

          {profileImageUrl &&
          !imageError ? (

            <img
              src={profileImageUrl}
              alt=""
              className="profile-avatar"
              onError={() =>
                setImageError(true)
              }
            />

          ) : (

            <FaUserCircle
              className="profile-icon"
            />

          )}

          <div>

            <h4>
              {displayName}
            </h4>

            <p>
              {displaySubtitle}
            </p>

          </div>

        </div>

      </div>

    </header>
  );
}

export default TopNavbar;