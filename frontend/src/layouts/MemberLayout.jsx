import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import MemberProvider from "../context/MemberContext";
import MemberSidebar from "./MemberSidebar";
import TopNavbar from "./TopNavbar";
import "./MainLayout.css";

function MemberLayout() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("app_theme") || "Light Mode";
    if (savedTheme === "Dark Mode") {
      document.documentElement.classList.add("dark-theme");
    } else {
      document.documentElement.classList.remove("dark-theme");
    }
  }, []);

  return (
    <MemberProvider>
      <div className={`app-layout ${collapsed ? "collapsed" : ""}`}>
        <MemberSidebar collapsed={collapsed} setCollapsed={setCollapsed} />
        <div className="app-content">
          <TopNavbar />
          <main className="page-content">
            <Outlet />
          </main>
        </div>
      </div>
    </MemberProvider>
  );
}

export default MemberLayout;