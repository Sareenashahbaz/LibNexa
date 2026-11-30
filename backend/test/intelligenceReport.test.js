const test = require("node:test");
const assert = require("node:assert/strict");
const {
    prepareIntelligenceReportData
} = require("../utils/intelligenceReportData");

const healthFixture = (overrides = {}) => [{
    total_active_books: 4,
    total_inventory_copies: 54,
    out_of_stock_books: 0,
    total_pending_reservations: 0,
    unpaid_fines_count: 0,
    unpaid_fines_amount: 0,
    total_active_loans: 4,
    total_overdue_loans: 0,
    total_active_members: 10,
    ...overrides
}];

const memberFixture = (overrides = {}) => ({
    member_id: 1,
    full_name: "Test Member",
    fine_count: 0,
    total_fines: 0,
    overdue_count: 0,
    active_loan_count: 0,
    ...overrides
});

const bookFixture = (overrides = {}) => ({
    book_id: 1,
    title: "Test Book",
    category: "Test",
    total_copies: 5,
    available_copies: 4,
    borrow_count: 12,
    recent_borrow_count: 4,
    pending_reservations: 0,
    active_loans: 1,
    ...overrides
});

test("report keeps 90-day demand distinct from historical borrowing", () => {
    const report = prepareIntelligenceReportData(
        healthFixture(),
        [],
        [bookFixture({ borrow_count: 20, recent_borrow_count: 6 })]
    );

    assert.equal(report.books[0].recent_borrow_count, 6);
    assert.equal(report.books[0].borrow_count, 20);
    assert.equal(report.books[0].priority_level, "Medium");
});

test("overdue-only members appear with return reason and no fine reminder", () => {
    const report = prepareIntelligenceReportData(
        healthFixture({ total_active_loans: 4, total_overdue_loans: 4 }),
        [memberFixture({ overdue_count: 1, active_loan_count: 1 })],
        []
    );

    assert.equal(report.members.length, 1);
    assert.equal(report.members[0].risk_level, "Low");
    assert.equal(report.members[0].fine_count, 0);
    assert.equal(report.members[0].total_fines, 0);
    assert.equal(report.members[0].risk_reason, "1 active overdue loan(s)");
    assert.match(report.members[0].recommendation, /book return/);
    assert.ok(report.recommendations.some((item) => /Request book return/.test(item)));
    assert.ok(!report.recommendations.some((item) => /fine|payment|collect/i.test(item)));
});

test("paid-fines-only members are excluded when there are no outstanding conditions", () => {
    const report = prepareIntelligenceReportData(
        healthFixture(),
        [memberFixture()],
        []
    );

    assert.deepEqual(report.members, []);
    assert.ok(!report.recommendations.some((item) => /fine|payment|collect/i.test(item)));
});

test("fine-only members receive a balance reason and payment recommendation", () => {
    const report = prepareIntelligenceReportData(
        healthFixture({ unpaid_fines_count: 1, unpaid_fines_amount: 125 }),
        [memberFixture({ fine_count: 1, total_fines: 125 })],
        []
    );

    assert.equal(report.members[0].risk_level, "Low");
    assert.equal(report.members[0].risk_reason, "1 outstanding fine(s) totaling PKR 125.00");
    assert.equal(report.members[0].recommendation, "Request fine payment");
    assert.ok(report.recommendations.some((item) => /Request fine payment/.test(item)));
});

test("members with fines and overdue loans receive a combined recommendation", () => {
    const report = prepareIntelligenceReportData(
        healthFixture({ unpaid_fines_count: 1, unpaid_fines_amount: 600 }),
        [memberFixture({
            fine_count: 1,
            total_fines: 600,
            overdue_count: 1,
            active_loan_count: 1
        })],
        []
    );

    assert.equal(
        report.members[0].recommendation,
        "Request book return and settlement of outstanding fines"
    );
    assert.match(report.members[0].risk_reason, /overdue loan.*and.*outstanding fine/);
});

test("zero reservations and zero unpaid fines produce no collection recommendation", () => {
    const report = prepareIntelligenceReportData(
        healthFixture(),
        [],
        [bookFixture({ recent_borrow_count: 1, borrow_count: 1 })]
    );

    assert.equal(report.health.metrics.pendingReservations, 0);
    assert.equal(report.health.metrics.unpaidFinesAmount, 0);
    assert.ok(!report.alerts.some((alert) => /reservation|fine collection/i.test(`${alert.message} ${alert.action}`)));
    assert.ok(!report.recommendations.some((item) => /fine collection|fine payment|reservation pressure/i.test(item)));
});

test("out-of-stock title with active reservation pressure generates an alert", () => {
    const report = prepareIntelligenceReportData(
        healthFixture({ out_of_stock_books: 1, total_pending_reservations: 1 }),
        [],
        [bookFixture({ available_copies: 0, pending_reservations: 1, recent_borrow_count: 4 })]
    );

    assert.ok(report.alerts.some((alert) => alert.type === "Inventory Alert"));
    assert.ok(report.recommendations.some((item) => /purchase additional copies/i.test(item)));
});

test("health score preserves formula and reconciles four overdue of four active loans", () => {
    const report = prepareIntelligenceReportData(
        healthFixture({ total_active_loans: 4, total_overdue_loans: 4 }),
        [
            memberFixture({ member_id: 1, overdue_count: 1, active_loan_count: 1 }),
            memberFixture({ member_id: 2, overdue_count: 1, active_loan_count: 1 }),
            memberFixture({ member_id: 3, overdue_count: 1, active_loan_count: 1 }),
            memberFixture({ member_id: 4, overdue_count: 1, active_loan_count: 1 })
        ],
        []
    );

    assert.equal(report.health.penalties.overduePenalty, 30);
    assert.equal(report.health.penalties.inventoryPenalty, 0);
    assert.equal(report.health.penalties.reservationPenalty, 0);
    assert.equal(report.health.penalties.riskPenalty, 0);
    assert.equal(report.health.health_score, 70);
});

test("overdue rate threshold produces the same High alert used by the Centre", () => {
    const report = prepareIntelligenceReportData(
        healthFixture({ total_active_loans: 4, total_overdue_loans: 4 }),
        [],
        []
    );

    assert.ok(report.alerts.some((alert) => (
        alert.type === "Overdue Alert" &&
        alert.severity === "High" &&
        /4 of 4 active loans/.test(alert.message)
    )));
});
