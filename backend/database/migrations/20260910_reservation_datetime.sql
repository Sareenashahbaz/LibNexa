-- LibNexa reservation date/time support.
-- Modify reservations.reservation_date from DATE to DATETIME to preserve full reservation timestamps.

ALTER TABLE reservations
    MODIFY COLUMN reservation_date DATETIME NOT NULL;
