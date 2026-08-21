import { NavLink } from "react-router-dom";

import {
  FaBook,
  FaUsers,
  FaExchangeAlt,
  FaClipboardList,
  FaMoneyBillWave,
  FaSignOutAlt,
  FaHome,
  FaChevronLeft,
  FaChevronRight,
  FaEnvelope,
  FaCog,
} from "react-icons/fa";

import "./Sidebar.css";

import useAuth from "../hooks/useAuth";

// LibNexa logo
import libnexaLogo from "../assets/images/libnexa-logo.png";

const menuItems = [
  {
    name: "Dashboard",
    path: "/librarian/dashboard",
    icon: <FaHome />,
  },
  {
    name: "Books",
    path: "/librarian/books",
    icon: <FaBook />,
  },
  {
    name: "Members",
    path: "/librarian/members",
    icon: <FaUsers />,
  },
  {
    name: "Transactions",
    path: "/librarian/transactions",
    icon: <FaExchangeAlt />,
  },
  {
    name: "Reservations",
    path: "/librarian/reservations",
    icon: <FaClipboardList />,
  },
  {
    name: "Fines",
    path: "/librarian/fines",
    icon: <FaMoneyBillWave />,
  },
  {
    name: "Contact Inquiries",
    path: "/librarian/inquiries",
    icon: <FaEnvelope />,
  },
  {
    name: "Settings",
    path: "/librarian/settings",
    icon: <FaCog />,
  },
];

function LibrarianSidebar({ collapsed, setCollapsed }) {
  const { logout } = useAuth();

  return (
    <aside
      className={`sidebar ${
        collapsed ? "sidebar-collapsed" : ""
      }`}
    >
      {/* Toggle Button */}
      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
      </button>

      <div>
        {/* LibNexa Brand */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-image-wrapper">
            <img
              src={libnexaLogo}
              alt="LibNexa"
              className="sidebar-logo-image"
            />
          </div>

          <div className="logo-text">
            <h2>LibNexa</h2>
            <p>Librarian Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              title={collapsed ? item.name : ""}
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

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <button
          className="logout-btn"
          onClick={logout}
          title={collapsed ? "Logout" : ""}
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

export default LibrarianSidebar;