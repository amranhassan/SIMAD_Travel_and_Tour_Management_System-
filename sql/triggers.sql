-- ==========================================
-- PL/SQL GROUP PROJECT: DATABASE TRIGGERS
-- ==========================================

-- 1. BEFORE TRIGGER: Enforces business validation before a booking is inserted or updated.
-- Ensures that the booking date is not in the past.
CREATE OR REPLACE TRIGGER TRG_BEFORE_BOOKING
BEFORE INSERT OR UPDATE ON BOOKINGS
FOR EACH ROW
BEGIN
    -- Enforce booking date is not in the past
    IF :NEW.booking_date < TRUNC(SYSDATE) THEN
        RAISE_APPLICATION_ERROR(-20005, 'Digniin: Taariikhda ballanshada ma noqon karto mid tagto ah.');
    END IF;
END;
/

-- 2. AFTER TRIGGER: Automatically updates booking status to 'PAID' when a payment is recorded.
-- Enforces the business rule that payments finalize the booking status.
CREATE OR REPLACE TRIGGER TRG_AFTER_PAYMENT
AFTER INSERT ON PAYMENTS
FOR EACH ROW
BEGIN
    UPDATE BOOKINGS
    SET status = 'PAID'
    WHERE booking_id = :NEW.booking_id;
END;
/
