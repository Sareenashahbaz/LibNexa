import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import MemberLayout from "../layouts/MemberLayout";
import ProtectedRoutes from "./ProtectedRoutes";

import Dashboard from "../pages/dashboard/Dashboard";
import Books from "../pages/books/Books";
import Members from "../pages/members/Members";
import Transactions from "../pages/transactions/Transactions";
import Reservations from "../pages/reservations/Reservations";
import Fines from "../pages/fines/Fines";
import Reports from "../pages/reports/Reports";
import Intelligence from "../pages/intelligence/Intelligence";
import Settings from "../pages/settings/Settings";
import AuthLayout from "../layouts/AuthLayout";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Home from "../pages/public/Home";
import Catalogue from "../pages/public/Catalogue";
import CatalogueBookDetails from "../pages/public/CatalogueBookDetails";

// Member portal pages (built next, one at a time)
import MemberDashboard from "../pages/member/MemberDashboard";
import MemberBooks from "../pages/member/MemberBooks";
import MemberBorrowed from "../pages/member/MemberBorrowed";
import MemberReservations from "../pages/member/MemberReservations";
import MemberFines from "../pages/member/MemberFines";
import MemberProfile from "../pages/member/MemberProfile";
import MemberPayments from "../pages/member/MemberPayments";
function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
<Route path="/catalogue" element={<Catalogue />} />
<Route path="/catalogue/:id" element={<CatalogueBookDetails />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Admin / Librarian section — now explicitly gated */}
        <Route
          element={
            <ProtectedRoutes allowedRoles={["Admin", "Librarian"]}>
              <MainLayout />
            </ProtectedRoutes>
          }
        >
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/books" element={<Books />} />
          <Route path="/members" element={<Members />} />
          <Route path="/transactions" element={<Transactions />} />
          <Route path="/reservations" element={<Reservations />} />
          <Route path="/fines" element={<Fines />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/intelligence" element={<Intelligence />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* Member portal section */}
        <Route
          element={
            <ProtectedRoutes allowedRoles={["Member"]}>
              <MemberLayout />
            </ProtectedRoutes>
          }
        >
          <Route path="/member/dashboard" element={<MemberDashboard />} />
          <Route path="/member/books" element={<MemberBooks />} />
          <Route path="/member/borrowed" element={<MemberBorrowed />} />
          <Route path="/member/reservations" element={<MemberReservations />} />
          <Route path="/member/fines" element={<MemberFines />} />
          <Route
  path="/member/payments"
  element={<MemberPayments />}
/>
          <Route path="/member/profile" element={<MemberProfile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
