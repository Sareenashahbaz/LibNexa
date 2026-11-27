const path = require("path");
const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "LibNexa Library Management System API",
      version: "1.0.0",
      description:
        "Comprehensive, professional REST API documentation for the LibNexa Library Management System backend. Covers authentication, catalog management, membership, circulation, fines, reservations, reporting, analytics, automated intelligence, payments, and contact inquiries.",
    },
    servers: [
      {
        url: "http://localhost:5000",
        description: "Local development server",
      },
    ],
    tags: [
      {
        name: "Authentication",
        description: "User registration, login, profile management, and password handling",
      },
      {
        name: "Books",
        description: "Book catalog management, searching, restoring, and inventory control",
      },
      {
        name: "Members",
        description: "Library member profiles, searching, creation, updates, and deactivation",
      },
      {
        name: "Transactions",
        description: "Circulation management, issuing books, returning books, and transaction history",
      },
      {
        name: "Fines",
        description: "Fine assessment, payment settlement, and overdue penalty records",
      },
      {
        name: "Reservations",
        description: "Book reservation queues, pending holds, and cancellation workflows",
      },
      {
        name: "Recommendations",
        description: "Popularity and personalized member reading recommendation algorithms",
      },
      {
        name: "Analytics",
        description: "Executive dashboards, borrowing trends, and collection category distribution",
      },
      {
        name: "Reports",
        description: "JSON data reports and PDF / Excel document exports for administrative auditing",
      },
      {
        name: "Email",
        description: "Automated library notification service diagnostics and test triggers",
      },
      {
        name: "Intelligence",
        description: "AI-driven demand forecasting, inventory acquisition scoring, member risk profiling, and library health scoring",
      },
      {
        name: "Payments",
        description: "Digital fine payment requests, payment processing, and transaction settlement",
      },
      {
        name: "Librarian Dashboard",
        description: "Operational key performance indicators and summaries for library staff",
      },
      {
        name: "Settings",
        description: "Global circulation policies, fine rates, maintenance mode, and personal alert preferences",
      },
      {
        name: "Extension Requests",
        description: "Loan extension requests, librarian approvals, and rejection workflows",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description:
            "JWT Bearer authorization token. Provide the token in the Authorization header formatted as: Bearer <token>",
        },
      },
      schemas: {
        ErrorResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "An error occurred while processing the request.",
            },
            error: {
              type: "string",
              description: "Optional internal error or exception details",
            },
          },
        },
        SuccessMessageResponse: {
          type: "object",
          properties: {
            message: {
              type: "string",
              example: "Operation completed successfully.",
            },
          },
        },
        User: {
          type: "object",
          properties: {
            user_id: {
              type: "integer",
              example: 1,
            },
            username: {
              type: "string",
              example: "john_doe",
            },
            role: {
              type: "string",
              enum: ["Admin", "Librarian", "Member"],
              example: "Member",
            },
          },
        },
        UserProfile: {
          type: "object",
          properties: {
            user_id: {
              type: "integer",
              example: 1,
            },
            username: {
              type: "string",
              example: "john_doe",
            },
            role: {
              type: "string",
              enum: ["Admin", "Librarian", "Member"],
              example: "Member",
            },
            member_id: {
              type: "integer",
              nullable: true,
              example: 1,
            },
            full_name: {
              type: "string",
              nullable: true,
              example: "John Doe",
            },
            email: {
              type: "string",
              nullable: true,
              example: "john@example.com",
            },
            phone: {
              type: "string",
              nullable: true,
              example: "+92 300 1234567",
            },
            address: {
              type: "string",
              nullable: true,
              example: "123 Library Lane, City",
            },
            profile_image: {
              type: "string",
              nullable: true,
              example: "/uploads/profiles/member-1-1718000000000.jpg",
            },
          },
        },
        Book: {
          type: "object",
          properties: {
            book_id: {
              type: "integer",
              example: 1,
            },
            isbn: {
              type: "string",
              example: "978-0132350884",
            },
            title: {
              type: "string",
              example: "Clean Code",
            },
            author: {
              type: "string",
              example: "Robert C. Martin",
            },
            category: {
              type: "string",
              example: "Software Engineering",
            },
            publisher: {
              type: "string",
              example: "Prentice Hall",
            },
            publication_year: {
              type: "integer",
              example: 2008,
            },
            total_copies: {
              type: "integer",
              example: 5,
            },
            available_copies: {
              type: "integer",
              example: 4,
            },
            shelf_location: {
              type: "string",
              example: "Shelf A-3",
            },
            cover_image: {
              type: "string",
              nullable: true,
              example: "/uploads/books/book-1718000000000-123456789.jpg",
            },
            status: {
              type: "string",
              enum: ["Active", "Inactive"],
              example: "Active",
            },
          },
        },
        Member: {
          type: "object",
          properties: {
            member_id: {
              type: "integer",
              example: 1,
            },
            user_id: {
              type: "integer",
              nullable: true,
              example: 2,
            },
            full_name: {
              type: "string",
              example: "Jane Smith",
            },
            email: {
              type: "string",
              example: "jane.smith@example.com",
            },
            phone: {
              type: "string",
              example: "+92 321 7654321",
            },
            address: {
              type: "string",
              example: "456 Campus Ave, City",
            },
            membership_date: {
              type: "string",
              format: "date",
              example: "2026-01-15",
            },
            status: {
              type: "string",
              enum: ["Active", "Inactive"],
              example: "Active",
            },
            profile_image: {
              type: "string",
              nullable: true,
              example: "/uploads/profiles/member-2-1718000000000.png",
            },
          },
        },
        Transaction: {
          type: "object",
          properties: {
            transaction_id: {
              type: "integer",
              example: 10,
            },
            full_name: {
              type: "string",
              example: "Jane Smith",
            },
            title: {
              type: "string",
              example: "Clean Code",
            },
            issue_date: {
              type: "string",
              format: "date",
              example: "2026-08-01",
            },
            due_date: {
              type: "string",
              format: "date",
              example: "2026-08-15",
            },
            return_date: {
              type: "string",
              format: "date",
              nullable: true,
              example: "2026-08-14",
            },
            status: {
              type: "string",
              enum: ["Issued", "Returned", "Overdue", "Requested", "Return Requested"],
              example: "Issued",
            },
          },
        },
        ExtensionRequest: {
          type: "object",
          properties: {
            request_id: {
              type: "integer",
              example: 1,
            },
            transaction_id: {
              type: "integer",
              example: 10,
            },
            member_id: {
              type: "integer",
              example: 2,
            },
            requested_days: {
              type: "integer",
              example: 7,
            },
            reason: {
              type: "string",
              example: "Need extra time for exam preparation",
            },
            status: {
              type: "string",
              enum: ["Pending", "Approved", "Rejected"],
              example: "Pending",
            },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-08-28T10:00:00.000Z",
            },
          },
        },
        Fine: {
          type: "object",
          properties: {
            fine_id: {
              type: "integer",
              example: 5,
            },
            transaction_id: {
              type: "integer",
              example: 10,
            },
            fine_amount: {
              type: "number",
              example: 150.0,
            },
            paid_status: {
              type: "string",
              enum: ["Paid", "Unpaid"],
              example: "Unpaid",
            },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-08-16T10:00:00.000Z",
            },
          },
        },
        FineDetail: {
          type: "object",
          properties: {
            fine_id: {
              type: "integer",
              example: 5,
            },
            member_name: {
              type: "string",
              example: "Jane Smith",
            },
            book_title: {
              type: "string",
              example: "Clean Code",
            },
            issue_date: {
              type: "string",
              format: "date",
              example: "2026-07-20",
            },
            due_date: {
              type: "string",
              format: "date",
              example: "2026-08-03",
            },
            return_date: {
              type: "string",
              format: "date",
              nullable: true,
              example: "2026-08-06",
            },
            fine_amount: {
              type: "number",
              example: 150.0,
            },
            paid_status: {
              type: "string",
              enum: ["Paid", "Unpaid"],
              example: "Unpaid",
            },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-08-06T12:00:00.000Z",
            },
          },
        },
        Reservation: {
          type: "object",
          properties: {
            reservation_id: {
              type: "integer",
              example: 3,
            },
            member_id: {
              type: "integer",
              example: 1,
            },
            book_id: {
              type: "integer",
              example: 4,
            },
            reservation_date: {
              type: "string",
              format: "date-time",
              example: "2026-08-25T14:20:00.000Z",
            },
            status: {
              type: "string",
              enum: ["Pending", "Fulfilled", "Cancelled"],
              example: "Pending",
            },
          },
        },
        ReservationDetail: {
          type: "object",
          properties: {
            reservation_id: {
              type: "integer",
              example: 3,
            },
            full_name: {
              type: "string",
              example: "Jane Smith",
            },
            title: {
              type: "string",
              example: "Design Patterns",
            },
            reservation_date: {
              type: "string",
              format: "date-time",
              example: "2026-08-25T14:20:00.000Z",
            },
            status: {
              type: "string",
              enum: ["Pending", "Fulfilled", "Cancelled"],
              example: "Pending",
            },
          },
        },
        Payment: {
          type: "object",
          properties: {
            payment_id: {
              type: "integer",
              example: 1,
            },
            fine_id: {
              type: "integer",
              example: 5,
            },
            member_id: {
              type: "integer",
              example: 2,
            },
            amount: {
              type: "number",
              example: 150.0,
            },
            payment_method: {
              type: "string",
              enum: ["Credit Card", "Debit Card", "Cash", "JazzCash", "EasyPaisa", "Bank Transfer"],
              example: "Credit Card",
            },
            payment_status: {
              type: "string",
              enum: ["Pending", "Completed", "Failed"],
              example: "Completed",
            },
            payment_date: {
              type: "string",
              format: "date-time",
              example: "2026-08-20T11:45:00.000Z",
            },
          },
        },
        ContactInquiry: {
          type: "object",
          properties: {
            inquiry_id: {
              type: "integer",
              example: 12,
            },
            name: {
              type: "string",
              example: "Ali Khan",
            },
            email: {
              type: "string",
              example: "ali.khan@example.com",
            },
            subject: {
              type: "string",
              example: "Inquiry about IEEE Xplore subscription",
            },
            message: {
              type: "string",
              example: "Does the library provide remote access to IEEE digital library journals?",
            },
            status: {
              type: "string",
              enum: ["New", "In Progress", "Replied", "Resolved", "Archived"],
              example: "New",
            },
            priority: {
              type: "string",
              enum: ["Low", "Normal", "High", "Urgent"],
              example: "Normal",
            },
            assigned_to: {
              type: "integer",
              nullable: true,
              example: 3,
            },
            assigned_username: {
              type: "string",
              nullable: true,
              example: "librarian_sarah",
            },
            admin_response: {
              type: "string",
              nullable: true,
              example: "Yes, you can access IEEE Xplore using your library portal credentials via the electronic resources section.",
            },
            created_at: {
              type: "string",
              format: "date-time",
              example: "2026-08-26T09:30:00.000Z",
            },
            updated_at: {
              type: "string",
              format: "date-time",
              example: "2026-08-26T10:15:00.000Z",
            },
            responded_at: {
              type: "string",
              format: "date-time",
              nullable: true,
              example: "2026-08-26T10:15:00.000Z",
            },
          },
        },
        SystemSettings: {
          type: "object",
          properties: {
            max_borrow_limit: {
              type: "string",
              example: "5",
              description: "Maximum number of books a member may borrow simultaneously (1 - 50)",
            },
            loan_period_days: {
              type: "string",
              example: "14",
              description: "Standard book loan duration in days (1 - 365)",
            },
            daily_fine_rate: {
              type: "string",
              example: "50",
              description: "Daily overdue penalty rate in system currency",
            },
            reservation_expiry_days: {
              type: "string",
              example: "3",
              description: "Number of days before pending reservations automatically cancel (1 - 30)",
            },
            system_currency: {
              type: "string",
              enum: ["PKR", "USD", "EUR", "GBP"],
              example: "PKR",
            },
            maintenance_mode: {
              type: "string",
              enum: ["true", "false"],
              example: "false",
              description: "Restricts member portal borrowing and reservations when enabled",
            },
          },
        },
        NotificationPreferences: {
          type: "object",
          properties: {
            email_overdue_alerts: {
              type: "boolean",
              example: true,
            },
            email_fine_alerts: {
              type: "boolean",
              example: true,
            },
          },
        },
        NotificationItem: {
          type: "object",
          properties: {
            type: {
              type: "string",
              enum: ["overdue", "due-soon", "reservation", "fine"],
              example: "overdue",
            },
            message: {
              type: "string",
              example: '"Clean Code" is overdue.',
            },
            link: {
              type: "string",
              example: "/member/borrowed",
            },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, "../routes/*.js").replace(/\\/g, "/"),
  ],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;