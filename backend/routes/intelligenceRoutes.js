const express = require("express");

const router = express.Router();

const intelligenceModel = require("../models/intelligenceModel");
const intelligenceController = require("../controllers/intelligenceController");


/*
 * =========================================================
 * 1. CATEGORY DEMAND
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/demand-prediction:
 *   get:
 *     summary: Category demand analysis
 *     description: Analyzes historical borrowing activity across book categories and returns borrowing counts ordered by demand.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Demand prediction generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Demand prediction generated
 *                 categories:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       borrow_count:
 *                         type: integer
 *                         example: 32
 *       500:
 *         description: Database error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

router.get(
    "/demand-prediction",
    intelligenceController.getDemandPrediction
);


/*
 * =========================================================
 * 2. BASIC ACQUISITION SUGGESTIONS
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/acquisition-suggestions:
 *   get:
 *     summary: Catalog acquisition suggestions
 *     description: Identifies active books with at least two historical borrowing transactions as potential acquisition candidates.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Acquisition suggestions generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Acquisition suggestions generated
 *                 suggestions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       book_id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Clean Code
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       available_copies:
 *                         type: integer
 *                         example: 1
 *                       borrow_count:
 *                         type: integer
 *                         example: 15
 *       500:
 *         description: Database error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

router.get(
    "/acquisition-suggestions",
    intelligenceController.getAcquisitionSuggestions
);


/*
 * =========================================================
 * 3. ACQUISITION DIAGNOSTIC DATA
 *
 * Kept intentionally so existing testing/debugging
 * workflows do not break.
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/test-data:
 *   get:
 *     summary: Raw acquisition intelligence diagnostic data
 *     description: Returns raw acquisition metrics for all active books, including historical borrowing count and pending reservation count.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Raw acquisition data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   book_id:
 *                     type: integer
 *                     example: 1
 *                   title:
 *                     type: string
 *                     example: Clean Code
 *                   category:
 *                     type: string
 *                     example: Software Engineering
 *                   available_copies:
 *                     type: integer
 *                     example: 2
 *                   borrow_count:
 *                     type: integer
 *                     example: 14
 *                   pending_reservations:
 *                     type: integer
 *                     example: 3
 *       500:
 *         description: Database error
 */

router.get("/test-data", (req, res) => {

    intelligenceModel.getAcquisitionData((err, results) => {

        if (err) {

            console.error(
                "Acquisition diagnostic error:",
                err
            );

            return res.status(500).json({
                message: "Database error"
            });
        }

        res.json(results || []);
    });

});


/*
 * =========================================================
 * 4. ACQUISITION INTELLIGENCE
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/acquisition-intelligence:
 *   get:
 *     summary: Multi-factor acquisition intelligence
 *     description: Evaluates borrowing demand, available stock, and pending reservations to calculate acquisition priority and recommendations.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Acquisition intelligence generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Acquisition intelligence generated
 *                 books:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       book_id:
 *                         type: integer
 *                         example: 1
 *                       title:
 *                         type: string
 *                         example: Clean Code
 *                       category:
 *                         type: string
 *                         example: Software Engineering
 *                       borrow_count:
 *                         type: integer
 *                         example: 15
 *                       available_copies:
 *                         type: integer
 *                         example: 0
 *                       pending_reservations:
 *                         type: integer
 *                         example: 4
 *                       demand_score:
 *                         type: integer
 *                         example: 4
 *                       supply_score:
 *                         type: integer
 *                         example: 3
 *                       reservation_score:
 *                         type: integer
 *                         example: 2
 *                       priority_score:
 *                         type: integer
 *                         example: 9
 *                       priority_level:
 *                         type: string
 *                         enum:
 *                           - High
 *                           - Medium
 *                           - Low
 *                         example: High
 *                       classification:
 *                         type: string
 *                         example: Critical Inventory Shortage
 *                       recommendation:
 *                         type: string
 *                         example: Purchase additional copies immediately
 *       500:
 *         description: Database error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

router.get(
    "/acquisition-intelligence",
    intelligenceController.getAcquisitionIntelligence
);


/*
 * =========================================================
 * 5. MEMBER RISK ANALYSIS
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/risk-members:
 *   get:
 *     summary: Member risk analysis
 *     description: Profiles members using fine count and accumulated fine amounts to assign High, Medium, or Low risk levels.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Risk member analysis generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Risk member analysis generated
 *                 members:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       member_id:
 *                         type: integer
 *                         example: 1
 *                       member_name:
 *                         type: string
 *                         example: John Doe
 *                       fine_count:
 *                         type: integer
 *                         example: 4
 *                       total_fines:
 *                         type: number
 *                         example: 2500
 *                       risk_level:
 *                         type: string
 *                         enum:
 *                           - High
 *                           - Medium
 *                           - Low
 *                         example: High
 *                       recommendation:
 *                         type: string
 *                         example: Monitor borrowing activity and send warning
 *       500:
 *         description: Database error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

router.get(
    "/risk-members",
    intelligenceController.getRiskMembers
);


/*
 * =========================================================
 * 6. HEALTH DATA DIAGNOSTIC
 *
 * Kept intentionally for testing/debugging.
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/health-data-test:
 *   get:
 *     summary: Raw library health indicators
 *     description: Returns the raw operational indicators used by the library health score calculation.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Raw library health data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_pending_reservations:
 *                   type: integer
 *                   example: 4
 *                 unpaid_fines_count:
 *                   type: integer
 *                   example: 6
 *                 unpaid_fines_amount:
 *                   type: number
 *                   example: 1850
 *                 out_of_stock_books:
 *                   type: integer
 *                   example: 2
 *       500:
 *         description: Database error
 */

router.get("/health-data-test", (req, res) => {

    intelligenceModel.getHealthScoreData((err, results) => {

        if (err) {

            console.error(
                "Health diagnostic error:",
                err
            );

            return res.status(500).json({
                message: "Database error"
            });
        }

        res.json(
            results && results.length
                ? results[0]
                : {}
        );
    });

});


/*
 * =========================================================
 * 7. LIBRARY HEALTH SCORE
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/health-score:
 *   get:
 *     summary: Library health score
 *     description: Computes an overall 0-100 operational health score using pending reservations, unpaid fines, out-of-stock books, and member risk indicators.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: Library health score generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Library health score generated
 *                 health_score:
 *                   type: number
 *                   example: 82
 *                 health_grade:
 *                   type: string
 *                   enum:
 *                     - Excellent
 *                     - Good
 *                     - Fair
 *                     - Needs Attention
 *                     - Critical
 *                   example: Good
 *                 penalties:
 *                   type: object
 *                   properties:
 *                     reservationPenalty:
 *                       type: number
 *                       example: 8
 *                     finePenalty:
 *                       type: number
 *                       example: 4
 *                     inventoryPenalty:
 *                       type: number
 *                       example: 0
 *                     riskPenalty:
 *                       type: number
 *                       example: 6
 *                 issues:
 *                   type: array
 *                   items:
 *                     type: string
 *                     example: 4 pending reservations
 *       500:
 *         description: Database error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

router.get(
    "/health-score",
    intelligenceController.getLibraryHealthScore
);


/*
 * =========================================================
 * 8. AI INSIGHTS
 * =========================================================
 */

/**
 * @swagger
 * /intelligence/insights:
 *   get:
 *     summary: Library operational insights
 *     description: Combines acquisition signals, member risk indicators, and financial health data into prioritized actionable insights.
 *     tags:
 *       - Intelligence
 *     responses:
 *       200:
 *         description: AI insights generated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: AI insights generated
 *                 total_insights:
 *                   type: integer
 *                   example: 4
 *                 insights:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       severity:
 *                         type: string
 *                         enum:
 *                           - High
 *                           - Medium
 *                           - Low
 *                         example: High
 *                       type:
 *                         type: string
 *                         example: Inventory Alert
 *                       message:
 *                         type: string
 *                         example: Clean Code has zero available copies and 3 pending reservations.
 *                       action:
 *                         type: string
 *                         example: Purchase additional copies.
 *       500:
 *         description: Database error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

router.get(
    "/insights",
    intelligenceController.getInsights
);


/*
 * =========================================================
 * EXPORT
 * =========================================================
 */

module.exports = router;