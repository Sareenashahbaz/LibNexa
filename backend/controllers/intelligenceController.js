const intelligenceModel = require("../models/intelligenceModel");
const {
    evaluateAcquisitionPriority,
    evaluateMemberRisk,
    calculateHealthScore,
    generateIntelligenceInsights
} = require("../utils/intelligenceRules");

/*
 * =========================================================
 * 1. DEMAND PREDICTION
 * =========================================================
 */

const getDemandPrediction = (req, res) => {
    intelligenceModel.getCategoryDemand((err, results) => {
        if (err) {
            console.error("Demand prediction error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json({
            message: "Demand prediction generated",
            categories: results || []
        });
    });
};


/*
 * =========================================================
 * 2. BASIC ACQUISITION SUGGESTIONS
 * =========================================================
 */

const getAcquisitionSuggestions = (req, res) => {
    intelligenceModel.getAcquisitionSuggestions((err, results) => {
        if (err) {
            console.error("Acquisition suggestions error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        res.json({
            message: "Acquisition suggestions generated",
            suggestions: results || []
        });
    });
};


/*
 * =========================================================
 * 3. ACQUISITION INTELLIGENCE
 * =========================================================
 */

const getAcquisitionIntelligence = (req, res) => {
    intelligenceModel.getAcquisitionData((err, results) => {
        if (err) {
            console.error("Acquisition intelligence error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        const books = results || [];

        const intelligence = books.map(evaluateAcquisitionPriority);

        /*
         * Sort: Highest priority score first, then highest pending reservations, then borrow count.
         */
        intelligence.sort((a, b) => {
            if (b.priority_score !== a.priority_score) {
                return b.priority_score - a.priority_score;
            }
            if (b.pending_reservations !== a.pending_reservations) {
                return b.pending_reservations - a.pending_reservations;
            }
            return (b.recent_borrow_count || 0) - (a.recent_borrow_count || 0);
        });

        res.json({
            message: "Acquisition intelligence generated",
            books: intelligence
        });
    });
};


/*
 * =========================================================
 * 4. MEMBER RISK ANALYSIS
 *
 * Returns active risk members only. Members with no unpaid fines
 * and no active overdue loans are excluded.
 * =========================================================
 */

const getRiskMembers = (req, res) => {
    intelligenceModel.getMemberRiskData((err, results) => {
        if (err) {
            console.error("Member risk error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        const members = results || [];

        const riskAnalysis = members
            .map(evaluateMemberRisk)
            .filter((member) => member.risk_level !== "No Risk");

        riskAnalysis.sort((a, b) => {
            const riskOrder = { High: 3, Medium: 2, Low: 1, "No Risk": 0 };
            if (riskOrder[b.risk_level] !== riskOrder[a.risk_level]) {
                return riskOrder[b.risk_level] - riskOrder[a.risk_level];
            }
            if (b.total_fines !== a.total_fines) {
                return b.total_fines - a.total_fines;
            }
            return b.overdue_count - a.overdue_count;
        });

        res.json({
            message: "Risk member analysis generated",
            members: riskAnalysis
        });
    });
};


/*
 * =========================================================
 * 5. LIBRARY HEALTH SCORE
 * =========================================================
 */

const getLibraryHealthScore = (req, res) => {
    intelligenceModel.getHealthScoreData((err, healthData) => {
        if (err) {
            console.error("Library health data error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        intelligenceModel.getMemberRiskData((err, riskData) => {
            if (err) {
                console.error("Library health risk data error:", err);
                return res.status(500).json({ message: "Database error" });
            }

            const health = calculateHealthScore(healthData, riskData);

            res.json({
                message: "Library health score generated",
                ...health
            });
        });
    });
};


/*
 * =========================================================
 * 6. RULE-BASED INTELLIGENCE INSIGHTS
 * =========================================================
 */

const getInsights = (req, res) => {
    intelligenceModel.getAcquisitionData((err, books) => {
        if (err) {
            console.error("Insights acquisition error:", err);
            return res.status(500).json({ message: "Database error" });
        }

        intelligenceModel.getMemberRiskData((err, members) => {
            if (err) {
                console.error("Insights member risk error:", err);
                return res.status(500).json({ message: "Database error" });
            }

            intelligenceModel.getHealthScoreData((err, health) => {
                if (err) {
                    console.error("Insights health error:", err);
                    return res.status(500).json({ message: "Database error" });
                }

                const healthRow = health && health.length ? health[0] : {};
                const insights = generateIntelligenceInsights(
                    books || [],
                    members || [],
                    healthRow
                );

                res.json({
                    message: "Rule-based insights generated",
                    total_insights: insights.length,
                    insights
                });
            });
        });
    });
};


module.exports = {
    getDemandPrediction,
    getAcquisitionSuggestions,
    getAcquisitionIntelligence,
    getRiskMembers,
    getLibraryHealthScore,
    getInsights,
    calculateHealthScore,
    evaluateMemberRisk
};