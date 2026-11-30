const evaluateAcquisitionPriority = (book) => {
    const borrowCount = Number(book.borrow_count) || 0;
    const recentBorrowCount = Number(book.recent_borrow_count) || 0;
    const availableCopies = Number(book.available_copies) || 0;
    const totalCopies = Number(book.total_copies) || 1;
    const pendingReservations = Number(book.pending_reservations) || 0;

    let demandScore = 0;
    if (recentBorrowCount >= 10) {
        demandScore = 4;
    } else if (recentBorrowCount >= 5) {
        demandScore = 3;
    } else if (recentBorrowCount >= 2) {
        demandScore = 2;
    } else if (recentBorrowCount >= 1) {
        demandScore = 1;
    }

    let supplyScore = 0;
    if (demandScore > 0 || pendingReservations > 0) {
        if (availableCopies === 0) {
            supplyScore = 4;
        } else if (availableCopies <= 1) {
            supplyScore = 3;
        } else if (availableCopies <= 2) {
            supplyScore = 2;
        } else if (availableCopies <= 5) {
            supplyScore = 1;
        }
    }

    let reservationScore = 0;
    if (pendingReservations >= 4) {
        reservationScore = 4;
    } else if (pendingReservations >= 2) {
        reservationScore = 3;
    } else if (pendingReservations >= 1) {
        reservationScore = 2;
    }

    const priorityScore = demandScore + supplyScore + reservationScore;

    let priorityLevel = "Low";
    let classification = "Healthy Stock";
    let recommendation = "Stock level is adequate for current circulation";

    if (recentBorrowCount === 0 && pendingReservations === 0) {
        priorityLevel = "Low";
        classification = availableCopies === 0 ? "Depleted / Inactive" : "Low Circulation";
        recommendation = "No recent borrowing demand recorded — acquisition not recommended";
    } else if (availableCopies === 0 && (pendingReservations > 0 || demandScore >= 2)) {
        priorityLevel = "High";
        classification = pendingReservations > 0 ? "Critical Inventory Shortage" : "Stock Depleted";
        recommendation = pendingReservations > 0
            ? `Purchase additional copies immediately (${pendingReservations} pending reservation${pendingReservations > 1 ? "s" : ""})`
            : "Out of stock with recent demand — restock to meet borrowing demand";
    } else if (pendingReservations > 0 && pendingReservations >= availableCopies) {
        priorityLevel = "High";
        classification = "Reservation Pressure";
        recommendation = "Reservation queue exceeds available stock — purchase additional copies";
    } else if (priorityScore >= 8 || (demandScore >= 3 && availableCopies <= 2)) {
        priorityLevel = "High";
        classification = "High Demand / Low Stock";
        recommendation = "High recent circulation with minimal remaining stock — increase inventory";
    } else if (
        priorityScore >= 5 ||
        (recentBorrowCount >= 3 && availableCopies <= 4) ||
        (demandScore >= 3 && availableCopies <= 4) ||
        (demandScore >= 3 && pendingReservations >= 1) ||
        demandScore >= 3
    ) {
        priorityLevel = "Medium";
        classification = availableCopies <= 2 ? "Moderate Demand / Low Stock" : "High Demand";
        recommendation = availableCopies <= 2
            ? "Low available copies — consider restocking if demand continues"
            : "Popular title — monitor stock levels regularly";
    }

    return {
        book_id: book.book_id,
        title: book.title,
        category: book.category,
        total_copies: totalCopies,
        available_copies: availableCopies,
        borrow_count: borrowCount,
        recent_borrow_count: recentBorrowCount,
        pending_reservations: pendingReservations,
        active_loans: Number(book.active_loans) || 0,
        demand_score: demandScore,
        supply_score: supplyScore,
        reservation_score: reservationScore,
        priority_score: priorityScore,
        priority_level: priorityLevel,
        classification,
        recommendation
    };
};

const evaluateMemberRisk = (member) => {
    const fineCount = Number(member.fine_count) || 0;
    const totalFines = Number(member.total_fines) || 0;
    const overdueCount = Number(member.overdue_count) || 0;
    const activeLoanCount = Number(member.active_loan_count) || 0;

    let riskLevel = "No Risk";
    let recommendation = "No outstanding issues";

    if (totalFines <= 0 && overdueCount <= 0) {
        return {
            member_id: member.member_id,
            member_name: member.full_name,
            fine_count: fineCount,
            total_fines: totalFines,
            overdue_count: overdueCount,
            active_loan_count: activeLoanCount,
            risk_level: riskLevel,
            recommendation
        };
    }

    if (overdueCount >= 3 || fineCount >= 3 || totalFines >= 2000) {
        riskLevel = "High";
    } else if (overdueCount >= 2 || fineCount >= 2 || totalFines >= 500) {
        riskLevel = "Medium";
    } else {
        riskLevel = "Low";
    }

    if (overdueCount > 0 && totalFines > 0) {
        recommendation = "Request book return and settlement of outstanding fines";
    } else if (overdueCount > 0) {
        recommendation = "Request book return";
    } else {
        recommendation = "Request fine payment";
    }

    const reasons = [];
    if (overdueCount > 0) {
        reasons.push(`${overdueCount} active overdue loan(s)`);
    }
    if (fineCount > 0) {
        reasons.push(`${fineCount} outstanding fine(s) totaling PKR ${totalFines.toFixed(2)}`);
    }

    return {
        member_id: member.member_id,
        member_name: member.full_name,
        fine_count: fineCount,
        total_fines: totalFines,
        overdue_count: overdueCount,
        active_loan_count: activeLoanCount,
        risk_level: riskLevel,
        risk_reason: reasons.join(" and "),
        recommendation
    };
};

const calculateHealthScore = (healthData, riskData = []) => {
    const data = healthData && healthData.length ? healthData[0] : {};
    const totalActiveBooks = Number(data.total_active_books) || 0;
    const totalInventoryCopies = Number(data.total_inventory_copies) || 0;
    const outOfStockBooks = Number(data.out_of_stock_books) || 0;
    const pendingReservations = Number(data.total_pending_reservations) || 0;
    const unpaidFinesCount = Number(data.unpaid_fines_count) || 0;
    const unpaidFinesAmount = Number(data.unpaid_fines_amount) || 0;
    const totalActiveLoans = Number(data.total_active_loans) || 0;
    const totalOverdueLoans = Number(data.total_overdue_loans) || 0;
    const totalActiveMembers = Number(data.total_active_members) || 0;

    let overduePenalty = 0;
    if (totalOverdueLoans > 0 && totalActiveLoans > 0) {
        const overdueRate = totalOverdueLoans / totalActiveLoans;
        overduePenalty = Math.min(30, Math.round(overdueRate * 30));
    } else if (totalOverdueLoans > 0) {
        overduePenalty = Math.min(30, totalOverdueLoans * 5);
    }

    let inventoryPenalty = 0;
    if (outOfStockBooks > 0 && totalActiveBooks > 0) {
        const stockoutRate = outOfStockBooks / totalActiveBooks;
        inventoryPenalty = Math.min(25, Math.round(stockoutRate * 35));
    } else if (outOfStockBooks > 0) {
        inventoryPenalty = Math.min(25, outOfStockBooks * 5);
    }

    let reservationPenalty = 0;
    if (pendingReservations > 0 && totalActiveBooks > 0) {
        const reservationRatio = pendingReservations / totalActiveBooks;
        reservationPenalty = Math.min(25, Math.round(reservationRatio * 20) + Math.min(10, pendingReservations * 2));
    } else if (pendingReservations > 0) {
        reservationPenalty = Math.min(25, pendingReservations * 2);
    }

    const finePenalty = Math.min(12, Math.round(unpaidFinesAmount / 500));
    let highRiskCount = 0;
    let mediumRiskCount = 0;

    (riskData || []).forEach((rawMember) => {
        const evaluated = evaluateMemberRisk(rawMember);
        if (evaluated.risk_level === "High") {
            highRiskCount += 1;
        } else if (evaluated.risk_level === "Medium") {
            mediumRiskCount += 1;
        }
    });

    const riskMemberPenalty = Math.min(8, highRiskCount * 4 + mediumRiskCount * 2);
    const riskPenalty = Math.min(20, finePenalty + riskMemberPenalty);
    let score = 100 - overduePenalty - inventoryPenalty - reservationPenalty - riskPenalty;
    score = Math.max(0, Math.min(100, Math.round(score)));

    let healthGrade = "Critical";
    if (score >= 90) {
        healthGrade = "Excellent";
    } else if (score >= 75) {
        healthGrade = "Good";
    } else if (score >= 60) {
        healthGrade = "Fair";
    } else if (score >= 40) {
        healthGrade = "Needs Attention";
    }

    const issues = [];
    if (totalOverdueLoans > 0) {
        issues.push(`${totalOverdueLoans} overdue loan(s) pending return`);
    }
    if (outOfStockBooks > 0) {
        issues.push(`${outOfStockBooks} active book title(s) out of stock`);
    }
    if (pendingReservations > 0) {
        issues.push(`${pendingReservations} pending reservation request(s)`);
    }
    if (unpaidFinesCount > 0) {
        issues.push(`${unpaidFinesCount} unpaid fine(s) totaling Rs. ${unpaidFinesAmount.toFixed(2)}`);
    }
    if (highRiskCount > 0) {
        issues.push(`${highRiskCount} high-risk member account(s) detected`);
    }

    return {
        health_score: score,
        health_grade: healthGrade,
        penalties: {
            overduePenalty,
            inventoryPenalty,
            reservationPenalty,
            finePenalty,
            riskMemberPenalty,
            riskPenalty
        },
        metrics: {
            totalActiveBooks,
            totalInventoryCopies,
            outOfStockBooks,
            pendingReservations,
            unpaidFinesCount,
            unpaidFinesAmount,
            totalActiveLoans,
            totalOverdueLoans,
            totalActiveMembers,
            highRiskCount,
            mediumRiskCount
        },
        issues
    };
};

const generateIntelligenceInsights = (books = [], members = [], healthRow = {}) => {
    const insights = [];

    books.forEach((book) => {
        const availableCopies = Number(book.available_copies) || 0;
        const pendingReservations = Number(book.pending_reservations) || 0;
        if (availableCopies === 0 && pendingReservations > 0) {
            insights.push({
                severity: "High",
                type: "Inventory Alert",
                message: `"${book.title}" is completely out of stock with ${pendingReservations} pending reservation(s).`,
                action: "Purchase additional copies immediately."
            });
        }
    });

    members.forEach((rawMember) => {
        const member = evaluateMemberRisk(rawMember);
        if (member.risk_level === "High") {
            insights.push({
                severity: "High",
                type: "Risk Member",
                message: `${member.member_name} requires attention: ${member.risk_reason}.`,
                action: member.recommendation
            });
        }
    });

    const totalActiveLoans = Number(healthRow.total_active_loans) || 0;
    const totalOverdueLoans = Number(healthRow.total_overdue_loans) || 0;
    if (totalOverdueLoans > 0 && totalActiveLoans > 0) {
        const overdueRate = (totalOverdueLoans / totalActiveLoans) * 100;
        if (overdueRate >= 25 || totalOverdueLoans >= 3) {
            insights.push({
                severity: overdueRate >= 50 ? "High" : "Medium",
                type: "Overdue Alert",
                message: `${totalOverdueLoans} of ${totalActiveLoans} active loans (${Math.round(overdueRate)}%) are overdue.`,
                action: "Contact affected members to request book returns."
            });
        }
    }

    const unpaidFinesAmount = Number(healthRow.unpaid_fines_amount) || 0;
    if (unpaidFinesAmount >= 2000) {
        insights.push({
            severity: "Medium",
            type: "Financial Alert",
            message: `Outstanding unpaid fines across library total PKR ${unpaidFinesAmount.toFixed(2)}.`,
            action: "Follow up on pending fine collections."
        });
    }

    books.forEach((book) => {
        const recentBorrowCount = Number(book.recent_borrow_count) || 0;
        const availableCopies = Number(book.available_copies) || 0;
        const pendingReservations = Number(book.pending_reservations) || 0;
        if (recentBorrowCount >= 5 && availableCopies === 1 && pendingReservations === 0) {
            insights.push({
                severity: "Medium",
                type: "Demand Trend",
                message: `"${book.title}" has high circulation with only 1 available copy remaining.`,
                action: "Monitor demand and consider increasing inventory."
            });
        }
    });

    const severityOrder = { High: 3, Medium: 2, Low: 1 };
    insights.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);
    return insights;
};

module.exports = {
    evaluateAcquisitionPriority,
    evaluateMemberRisk,
    calculateHealthScore,
    generateIntelligenceInsights
};
