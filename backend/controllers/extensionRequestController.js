const extensions = require('../models/extensionRequestModel');
const handle = (res, error, fallback) => { console.error(fallback, error); res.status(error.statusCode || 500).json({ message: error.statusCode ? error.message : fallback }); };
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

const request = async (req, res) => {
    const transactionId = Number(req.params.id);
    if (!Number.isInteger(transactionId) || !isDate(req.body.requested_due_date)) return res.status(400).json({ message: 'A valid transaction ID and requested due date are required.' });
    try { const id = await extensions.createForMember(req.user.user_id, transactionId, req.body.requested_due_date, req.body.request_message); res.status(201).json({ message: 'Extension request submitted successfully.', extension_request_id: id, status: 'Pending' }); }
    catch (error) { handle(res, error, 'Unable to submit extension request.'); }
};
const mine = async (req, res) => { try { res.json(await extensions.getForMember(req.user.user_id)); } catch (error) { handle(res, error, 'Unable to fetch extension requests.'); } };
const pending = async (req, res) => { try { const rows = await extensions.getPending(); res.json({ extension_requests: rows, count: rows.length }); } catch (error) { handle(res, error, 'Unable to fetch extension requests.'); } };
const approve = async (req, res) => { try { await extensions.review(Number(req.params.id), req.user.user_id, true, req.body.reviewer_reason); res.json({ message: 'Extension request approved.' }); } catch (error) { handle(res, error, 'Unable to approve extension request.'); } };
const reject = async (req, res) => { try { await extensions.review(Number(req.params.id), req.user.user_id, false, req.body.reviewer_reason); res.json({ message: 'Extension request rejected.' }); } catch (error) { handle(res, error, 'Unable to reject extension request.'); } };
module.exports = { request, mine, pending, approve, reject };
