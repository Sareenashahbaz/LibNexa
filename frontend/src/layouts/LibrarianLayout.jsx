import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import LibrarianSidebar from "./LibrarianSidebar";
import TopNavbar from "./TopNavbar";

import "./MainLayout.css";

function LibrarianLayout() {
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
    <div className={`app-layout ${collapsed ? "collapsed" : ""}`}>
      <LibrarianSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="app-content">
        <TopNavbar />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default LibrarianLayout;