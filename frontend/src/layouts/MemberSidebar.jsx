import { NavLink } from "react-router-dom";

import {
  FaHome,
  FaSearch,
  FaBookOpen,
  FaClipboardList,
  FaMoneyBillWave,
  FaUserCircle,
  FaSignOutAlt,
  FaChevronLeft,
  FaChevronRight,
  FaCreditCard,
  FaQuestionCircle,
} from "react-icons/fa";

import "./Sidebar.css";
import libnexaLogo from "../assets/images/libnexa-logo.png";
import useAuth from "../hooks/useAuth";


// ==========================================
// MEMBER SIDEBAR MENU
// ==========================================

const menuItems = [
  {
    name: "Dashboard",
    path: "/member/dashboard",
    icon: <FaHome />,
  },

  {
    name: "Search Books",
    path: "/member/books",
    icon: <FaSearch />,
  },

  {
    name: "My Borrowed Books",
    path: "/member/borrowed",
    icon: <FaBookOpen />,
  },

  {
    name: "My Reservations",
    path: "/member/reservations",
    icon: <FaClipboardList />,
  },

  {
    name: "My Fines",
    path: "/member/fines",
    icon: <FaMoneyBillWave />,
  },

  {
    name: "Payment History",
    path: "/member/payments",
    icon: <FaCreditCard />,
  },

  // ========================================
  // CONTACT / NEED HELP
  // ========================================

  {
    name: "Contact / Need Help",
    path: "/member/contact",
    icon: <FaQuestionCircle />,
  },
];


// ==========================================
// MEMBER SIDEBAR
// ==========================================

function MemberSidebar({ collapsed, setCollapsed }) {

  const { logout } = useAuth();

  return (
    <aside
      className={`sidebar ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >

      {/* ======================================
          SIDEBAR TOGGLE
      ====================================== */}

      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={
          collapsed
            ? "Expand sidebar"
            : "Collapse sidebar"
        }
      >

        {collapsed ? (
          <FaChevronRight />
        ) : (
          <FaChevronLeft />
        )}

      </button>


      {/* ======================================
          SIDEBAR MAIN CONTENT
      ====================================== */}

      <div>

        {/* ====================================
            LIBNEXA BRAND
        ==================================== */}

        <div className="sidebar-logo">

          <div className="sidebar-logo-image-wrapper">

            <img
              src={libnexaLogo}
              alt="LibNexa"
              className="sidebar-logo-image"
            />

          </div>


          <div className="logo-text">

            <h2>
              LibNexa
            </h2>

            <p>
              Member Portal
            </p>

          </div>

        </div>


        {/* ====================================
            NAVIGATION
        ==================================== */}

        <nav className="sidebar-menu">

          {menuItems.map((item) => (

            <NavLink
              key={item.path}
              to={item.path}
              title={
                collapsed
                  ? item.name
                  : ""
              }
              className={({ isActive }) =>
                isActive
                  ? "menu-item active"
                  : "menu-item"
              }
            >

              <span className="menu-icon">
                {item.icon}
              </span>

              <span className="menu-text">
                {item.name}
              </span>

            </NavLink>

          ))}

        </nav>

      </div>


      {/* ======================================
          SIDEBAR FOOTER
      ====================================== */}

      <div className="sidebar-footer">

        {/* Profile */}

        <NavLink
          to="/member/profile"
          className={({ isActive }) =>
            isActive
              ? "menu-item active"
              : "menu-item"
          }
          title={
            collapsed
              ? "Profile & Settings"
              : ""
          }
        >

          <FaUserCircle className="menu-icon" />

          <span className="menu-text">
            Profile & Settings
          </span>

        </NavLink>


        {/* Logout */}

        <button
          type="button"
          className="logout-btn"
          onClick={logout}
          title={
            collapsed
              ? "Logout"
              : ""
          }
        >

          <FaSignOutAlt className="menu-icon" />

          <span className="menu-text">
            Logout
          </span>

        </button>

      </div>

    </aside>
  );
}


export default MemberSidebar;