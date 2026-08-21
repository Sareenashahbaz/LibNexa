
import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
import MemberLayout from "../layouts/MemberLayout";
import LibrarianLayout from "../layouts/LibrarianLayout";
import ProtectedRoutes from "./ProtectedRoutes";

import Dashboard from "../pages/dashboard/Dashboard";
import Books from "../pages/books/Books";
import Members from "../pages/members/Members";
import Transactions from "../pages/transactions/Transactions";
import Reservations from "../pages/reservations/Reservations";
import Fines from "../pages/fines/Fines";
import Inquiries from "../pages/inquiries/Inquiries";
import Reports from "../pages/reports/Reports";
import Intelligence from "../pages/intelligence/Intelligence";
import Settings from "../pages/settings/Settings";

import AuthLayout from "../layouts/AuthLayout";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import Home from "../pages/public/Home";
import About from "../pages/public/About";
import Catalogue from "../pages/public/Catalogue";
import CatalogueBookDetails from "../pages/public/CatalogueBookDetails";
import Contact from "../pages/public/Contact";

// ==========================================
// MEMBER PORTAL PAGES
// ==========================================

import MemberDashboard from "../pages/member/MemberDashboard";
import MemberBooks from "../pages/member/MemberBooks";
import MemberBorrowed from "../pages/member/MemberBorrowed";
import MemberReservations from "../pages/member/MemberReservations";
import MemberFines from "../pages/member/MemberFines";
import MemberProfile from "../pages/member/MemberProfile";
import MemberPayments from "../pages/member/MemberPayments";
import MemberHelp from "../pages/member/MemberHelp";
import MemberContact from "../pages/member/MemberContact";

// ==========================================
// LIBRARIAN PORTAL
// ==========================================

import LibrarianDashboard from "../pages/librarian/LibrarianDashboard";
import LibrarianMembers from "../pages/librarian/LibrarianMembers";
import LibrarianInquiries from "../pages/librarian/LibrarianInquiries";


function AppRoutes() {

  return (

    <BrowserRouter>

      <Routes>

        {/* ======================================
            PUBLIC PAGES
        ====================================== */}

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/about"
          element={<About />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        <Route
          path="/catalogue"
          element={<Catalogue />}
        />

        <Route
          path="/catalogue/:id"
          element={<CatalogueBookDetails />}
        />


        {/* ======================================
            AUTHENTICATION
        ====================================== */}

        <Route element={<AuthLayout />}>

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

        </Route>


        {/* ======================================
            ADMIN SECTION
        ====================================== */}

        <Route
          element={
            <ProtectedRoutes allowedRoles={["Admin"]}>
              <MainLayout />
            </ProtectedRoutes>
          }
        >

          <Route
            path="/dashboard"
            element={<Dashboard />}
          />

          <Route
            path="/books"
            element={<Books />}
          />

          <Route
            path="/members"
            element={<Members />}
          />

          <Route
            path="/transactions"
            element={<Transactions />}
          />

          <Route
            path="/reservations"
            element={<Reservations />}
          />

          <Route
            path="/fines"
            element={<Fines />}
          />

          <Route
            path="/inquiries"
            element={<Inquiries />}
          />

          <Route
            path="/contact-inquiries"
            element={<Inquiries />}
          />

          <Route
            path="/reports"
            element={<Reports />}
          />

          <Route
            path="/intelligence"
            element={<Intelligence />}
          />

          <Route
            path="/settings"
            element={<Settings />}
          />

        </Route>


        {/* ======================================
            LIBRARIAN SECTION
        ====================================== */}

        <Route
          element={
            <ProtectedRoutes allowedRoles={["Librarian"]}>
              <LibrarianLayout />
            </ProtectedRoutes>
          }
        >

          <Route
            path="/librarian/dashboard"
            element={<LibrarianDashboard />}
          />

          <Route
            path="/librarian/books"
            element={<Books />}
          />

          <Route
            path="/librarian/members"
            element={<LibrarianMembers />}
          />

          <Route
            path="/librarian/transactions"
            element={<Transactions />}
          />

          <Route
            path="/librarian/reservations"
            element={<Reservations />}
          />

          <Route
            path="/librarian/fines"
            element={<Fines />}
          />

          <Route
            path="/librarian/inquiries"
            element={<LibrarianInquiries />}
          />

          <Route
            path="/librarian/settings"
            element={<Settings />}
          />

        </Route>


        {/* ======================================
            MEMBER PORTAL SECTION
        ====================================== */}

        <Route
          element={
            <ProtectedRoutes allowedRoles={["Member"]}>
              <MemberLayout />
            </ProtectedRoutes>
          }
        >

          <Route
            path="/member/dashboard"
            element={<MemberDashboard />}
          />

          <Route
            path="/member/books"
            element={<MemberBooks />}
          />

          <Route
            path="/member/borrowed"
            element={<MemberBorrowed />}
          />

          <Route
            path="/member/reservations"
            element={<MemberReservations />}
          />

          <Route
            path="/member/fines"
            element={<MemberFines />}
          />

          <Route
            path="/member/payments"
            element={<MemberPayments />}
          />

          <Route
            path="/member/profile"
            element={<MemberProfile />}
          />

          {/* ====================================
              MEMBER HELP
          ==================================== */}

          <Route
            path="/member/help"
            element={<MemberHelp />}
          />

          {/* ====================================
              MEMBER CONTACT / NEED HELP
          ==================================== */}

          <Route
            path="/member/contact"
            element={<MemberContact />}
          />

        </Route>

      </Routes>

    </BrowserRouter>

  );
}


export default AppRoutes;