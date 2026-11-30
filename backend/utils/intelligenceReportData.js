const {
    evaluateAcquisitionPriority,
    evaluateMemberRisk,
    calculateHealthScore,
    generateIntelligenceInsights
} = require("./intelligenceRules");

const prepareIntelligenceReportData = (healthData, riskData, acquisitionData) => {
    const health = calculateHealthScore(healthData, riskData);
    const rawBooks = acquisitionData || [];
    const rawMembers = riskData || [];
    const books = rawBooks.map(evaluateAcquisitionPriority);
    books.sort((a, b) => {
        if (b.priority_score !== a.priority_score) {
            return b.priority_score - a.priority_score;
        }
        if (b.pending_reservations !== a.pending_reservations) {
            return b.pending_reservations - a.pending_reservations;
        }
        return b.recent_borrow_count - a.recent_borrow_count;
    });
    const members = rawMembers
        .map(evaluateMemberRisk)
        .filter((member) => member.risk_level !== "No Risk");
    const riskOrder = { High: 3, Medium: 2, Low: 1 };
    members.sort((a, b) => {
        if (riskOrder[b.risk_level] !== riskOrder[a.risk_level]) {
            return riskOrder[b.risk_level] - riskOrder[a.risk_level];
        }
        if (b.total_fines !== a.total_fines) {
            return b.total_fines - a.total_fines;
        }
        return b.overdue_count - a.overdue_count;
    });

    const healthRow = {
        total_active_loans: health.metrics.totalActiveLoans,
        total_overdue_loans: health.metrics.totalOverdueLoans,
        unpaid_fines_amount: health.metrics.unpaidFinesAmount
    };
    const alerts = generateIntelligenceInsights(rawBooks, rawMembers, healthRow);
    const recommendations = [];

    members.forEach((member) => {
        if (member.recommendation !== "No outstanding issues") {
            recommendations.push(`${member.member_name}: ${member.recommendation}.`);
        }
    });

    books.forEach((book) => {
        if (book.priority_level !== "Low") {
            recommendations.push(`${book.title}: ${book.recommendation}.`);
        }
    });

    if (recommendations.length === 0) {
        recommendations.push("No immediate strategic actions are indicated by current metrics.");
    }

    return {
        health,
        books,
        members,
        alerts,
        recommendations
    };
};

module.exports = {
    prepareIntelligenceReportData
};
