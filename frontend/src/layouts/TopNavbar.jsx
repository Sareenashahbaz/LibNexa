// Application top navigation layout component.
import { useEffect, useState } from "react";
import "./TopNavbar.css";
import { FaBell, FaUserCircle } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import useMemberProfile from "../hooks/useMemberProfile";
import { getProfileImageUrl } from "../utils/profileImage";
import settingsService from "../services/settingsService";
import notificationService from "../services/notificationService";

const titles = {
  "/dashboard": "Dashboard", "/books": "Books", "/members": "Members", "/transactions": "Transactions", "/reservations": "Reservations", "/fines": "Fines", "/reports": "Reports", "/intelligence": "Intelligence", "/settings": "Settings",
  "/member/dashboard": "Dashboard", "/member/books": "Search Books", "/member/borrowed": "My Borrowed Books", "/member/reservations": "My Reservations", "/member/fines": "My Fines", "/member/payments": "Payment History", "/member/profile": "Profile",
};

function TopNavbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profile } = useMemberProfile();
  const [staffProfile, setStaffProfile] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const isMember = user?.role === "Member";
  const activeProfile = isMember ? profile : staffProfile || user;

  useEffect(() => {
    if (!user || isMember) return undefined;

    let active = true;
    const loadProfile = async () => {
      try {
        const response = await settingsService.getProfile();
        if (active) setStaffProfile(response.profile);
      } catch (error) {
        console.error("Unable to load staff profile:", error);
      }
    };

    loadProfile();
    window.addEventListener("profile-updated", loadProfile);
    return () => {
      active = false;
      window.removeEventListener("profile-updated", loadProfile);
    };
  }, [isMember, user?.user_id]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    const loadNotifications = async () => {
      try {
        const response = await notificationService.getAll();
        if (active) setNotifications(response.notifications || []);
      } catch (error) {
        console.error("Unable to load notifications:", error);
      }
    };
    loadNotifications();
    const timer = window.setInterval(loadNotifications, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user?.user_id]);

  const profileImageUrl = isMember
    ? getProfileImageUrl(profile?.profile_image)
    : getProfileImageUrl(activeProfile?.profile_image);

  useEffect(() => {
    setImageError(false);
  }, [profileImageUrl]);

  const displayName = isMember
    ? profile?.full_name || user?.username || "Account"
    : activeProfile?.full_name || activeProfile?.username || user?.username || "Account";

  const displaySubtitle = isMember
    ? profile?.email || user?.role || "Member"
    : activeProfile?.email || user?.role || "Library staff";

  return (
    <header className="top-navbar">

      <div className="navbar-left">
        <p className="navbar-kicker">Library workspace</p>
        <h1>{titles[pathname] || "Library"}</h1>
      </div>

      <div className="navbar-right">

        <div className="notification-menu">
        <button
          className="notification-btn"
          type="button"
          aria-label="Open notifications"
          onClick={() => setNotificationsOpen((open) => !open)}
        >
          <FaBell />
          {notifications.length > 0 && <span className="notification-badge">{notifications.length > 9 ? "9+" : notifications.length}</span>}
        </button>
        {notificationsOpen && (
          <div className="notification-panel">
            <div className="notification-panel__header">Notifications</div>
            {notifications.length ? notifications.map((item, index) => (
              <button
                className="notification-panel__item"
                key={`${item.type}-${index}`}
                type="button"
                onClick={() => { setNotificationsOpen(false); navigate(item.link); }}
              >
                {item.message}
              </button>
            )) : <p className="notification-panel__empty">You are all caught up.</p>}
          </div>
        )}
        </div>

        <div className="profile-box">
          {profileImageUrl && !imageError ? (
            <img
              src={profileImageUrl}
              alt=""
              className="profile-avatar"
              onError={() => setImageError(true)}
            />
          ) : (
            <FaUserCircle className="profile-icon" />
          )}

          <div>
            <h4>{displayName}</h4>
            <p>{displaySubtitle}</p>
          </div>
        </div>

      </div>

    </header>
  );
}

export default TopNavbar;
