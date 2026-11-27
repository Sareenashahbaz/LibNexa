-- LibNexa reservation priority and borrowing link migration.
-- Add nullable reservation_id to transactions table to link priority borrow requests to reservations.

ALTER TABLE transactions
    ADD COLUMN reservation_id INT NULL DEFAULT NULL AFTER book_id,
    ADD CONSTRAINT fk_transactions_reservation
        FOREIGN KEY (reservation_id) REFERENCES reservations(reservation_id) ON DELETE SET NULL,
    ADD INDEX idx_transactions_reservation (reservation_id);
