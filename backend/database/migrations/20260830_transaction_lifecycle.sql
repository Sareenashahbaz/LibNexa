-- LibNexa transaction lifecycle and extension-request support.
-- This migration is additive except for widening the existing transactions.status
-- enum and allowing issue/due dates to remain NULL until physical issuance.

ALTER TABLE transactions
    MODIFY COLUMN issue_date DATE NULL,
    MODIFY COLUMN due_date DATE NULL,
    MODIFY COLUMN status ENUM('Pending', 'Issued', 'Returned', 'Rejected', 'Cancelled', 'Overdue') NULL DEFAULT 'Issued',
    ADD COLUMN requested_at TIMESTAMP NULL DEFAULT NULL AFTER return_date,
    ADD INDEX idx_transactions_book_status (book_id, status),
    ADD INDEX idx_transactions_member_status (member_id, status);

CREATE TABLE extension_requests (
    extension_request_id INT AUTO_INCREMENT PRIMARY KEY,
    transaction_id INT NOT NULL,
    requested_due_date DATE NOT NULL,
    status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
    request_message TEXT NULL,
    reviewer_reason TEXT NULL,
    reviewed_by INT NULL,
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL DEFAULT NULL,
    CONSTRAINT fk_extension_request_transaction
        FOREIGN KEY (transaction_id) REFERENCES transactions(transaction_id),
    CONSTRAINT fk_extension_request_reviewer
        FOREIGN KEY (reviewed_by) REFERENCES users(user_id) ON DELETE SET NULL,
    INDEX idx_extension_requests_transaction_status (transaction_id, status),
    INDEX idx_extension_requests_status_requested_at (status, requested_at)
);
