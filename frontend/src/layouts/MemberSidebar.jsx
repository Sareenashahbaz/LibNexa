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
} from "react-icons/fa";

import "./Sidebar.css";
import useAuth from "../hooks/useAuth";
import logo from "../assets/images/libnexa-logo.png";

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
];

function MemberSidebar({ collapsed, setCollapsed }) {
  const { logout } = useAuth();

  return (
    <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>

      {/* Sidebar Toggle */}
      <button
        className="sidebar-toggle"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <FaChevronRight /> : <FaChevronLeft />}
      </button>


      <div>

        {/* =========================
            LOGO
        ========================= */}
        <div className="sidebar-logo">

          <div className="sidebar-logo-box">
            <img
              src={logo}
              alt="LibNexa"
              className="sidebar-logo-image"
            />
          </div>

          <div className="logo-text">
            <h2>LibNexa</h2>
            <p>Member</p>
          </div>

        </div>


        {/* =========================
            MENU
        ========================= */}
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


      {/* =========================
          FOOTER
      ========================= */}
      <div className="sidebar-footer">

        <NavLink
          to="/member/profile"
          className="menu-item"
          title={collapsed ? "Profile" : ""}
        >

          <FaUserCircle className="menu-icon" />

          <span className="menu-text">
            Profile
          </span>

        </NavLink>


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

export default MemberSidebar;