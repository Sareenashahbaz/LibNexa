const extensions = require('../models/extensionRequestModel');
const handle = (res, error, fallback) => { console.error(fallback, error); res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : fallback }); };
const isDate = value => {
    const text = String(value || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
};

const request = async (req, res) => {
    const transactionId = Number(req.params.id);
    if (!Number.isInteger(transactionId) || !isDate(req.body.requested_due_date)) return res.status(400).json({ message: 'A valid transaction ID and requested due date are required.' });
    try { const id = await extensions.createForMember(req.user.user_id, transactionId, req.body.requested_due_date, req.body.request_message); res.status(201).json({ message: 'Extension request submitted successfully.', extension_request_id: id, status: 'Pending' }); }
    catch (error) { handle(res, error, 'Unable to submit extension request.'); }
};
const mine = async (req, res) => { try { res.json(await extensions.getForMember(req.user.user_id)); } catch (error) { handle(res, error, 'Unable to fetch extension requests.'); } };
const pending = async (req, res) => { try { const rows = await extensions.getPending(); res.json({ extension_requests: rows, count: rows.length }); } catch (error) { handle(res, error, 'Unable to fetch extension requests.'); } };
const reviewRequest = async (req, res, approved) => {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId < 1) return res.status(400).json({ message: 'A valid extension request ID is required.' });
    try { await extensions.review(requestId, req.user.user_id, approved, req.body.reviewer_reason); res.json({ message: approved ? 'Extension request approved.' : 'Extension request rejected.' }); }
    catch (error) { handle(res, error, approved ? 'Unable to approve extension request.' : 'Unable to reject extension request.'); }
};
const approve = (req, res) => reviewRequest(req, res, true);
const reject = (req, res) => reviewRequest(req, res, false);
module.exports = { request, mine, pending, approve, reject };
