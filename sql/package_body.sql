CREATE OR REPLACE PACKAGE BODY TRAVEL_MGMT_PKG AS

    -- 1. Register or retrieve customer
    PROCEDURE REGISTER_CUSTOMER_PROC (
        p_first_name IN VARCHAR2,
        p_last_name  IN VARCHAR2,
        p_email      IN VARCHAR2,
        p_phone      IN VARCHAR2,
        p_customer_id OUT NUMBER
    ) IS
    BEGIN
        -- Attempt to find existing customer by email
        SELECT customer_id INTO p_customer_id
        FROM CUSTOMERS
        WHERE LOWER(email) = LOWER(p_email);
        
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            -- Customer doesn't exist, register them
            INSERT INTO CUSTOMERS (first_name, last_name, email, phone)
            VALUES (p_first_name, p_last_name, p_email, p_phone)
            RETURNING customer_id INTO p_customer_id;
        WHEN OTHERS THEN
            RAISE_APPLICATION_ERROR(-20001, 'Fashilad ka dhacday diiwaangelinta macaamilka: ' || SQLERRM);
    END REGISTER_CUSTOMER_PROC;

    -- 2. Compute available seats for a tour
    FUNCTION get_available_seats(p_tour_id IN NUMBER) RETURN NUMBER IS
        v_max_seats NUMBER := 0;
        v_booked_seats NUMBER := 0;
    BEGIN
        -- Fetch max seats
        SELECT max_seats INTO v_max_seats
        FROM TOURS
        WHERE tour_id = p_tour_id;

        -- Fetch currently booked seats (status is not CANCELLED)
        SELECT COUNT(*) INTO v_booked_seats
        FROM BOOKINGS
        WHERE tour_id = p_tour_id AND status != 'CANCELLED';

        RETURN (v_max_seats - v_booked_seats);
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RETURN 0;
        WHEN OTHERS THEN
            RETURN 0;
    END get_available_seats;

    -- 3. Compute total revenue for a tour (Demonstrates Explicit Cursor & Loop)
    FUNCTION get_tour_revenue(p_tour_id IN NUMBER) RETURN NUMBER IS
        v_total_revenue NUMBER := 0;
        
        -- Explicit Cursor
        CURSOR c_payments IS
            SELECT p.amount
            FROM PAYMENTS p
            JOIN BOOKINGS b ON p.booking_id = b.booking_id
            WHERE b.tour_id = p_tour_id AND b.status != 'CANCELLED';
            
        v_amount NUMBER;
    BEGIN
        OPEN c_payments;
        LOOP
            FETCH c_payments INTO v_amount;
            EXIT WHEN c_payments%NOTFOUND;
            v_total_revenue := v_total_revenue + v_amount;
        END LOOP;
        CLOSE c_payments;
        
        RETURN v_total_revenue;
    EXCEPTION
        WHEN OTHERS THEN
            IF c_payments%ISOPEN THEN
                CLOSE c_payments;
            END IF;
            RETURN 0;
    END get_tour_revenue;

    -- 4. Retrieve statistics for all tours (Demonstrates Records, Collections, and Cursor FOR loop)
    FUNCTION get_all_tour_stats RETURN tour_stats_table IS
        v_stats tour_stats_table := tour_stats_table(); -- Initialize collection
        v_counter NUMBER := 0;
        
        -- Explicit Cursor for tours
        CURSOR c_tours IS 
            SELECT tour_id, tour_name, destination FROM TOURS;
            
        -- Record variable to hold row data
        r_tour_stats tour_stats_rec;
    BEGIN
        -- Cursor FOR loop
        FOR r_tour IN c_tours LOOP
            v_counter := v_counter + 1;
            v_stats.EXTEND;
            
            r_tour_stats.tour_id := r_tour.tour_id;
            r_tour_stats.tour_name := r_tour.tour_name;
            r_tour_stats.destination := r_tour.destination;
            
            -- Call internal functions
            SELECT COUNT(*) INTO r_tour_stats.booked_seats
            FROM BOOKINGS
            WHERE tour_id = r_tour.tour_id AND status != 'CANCELLED';
            
            r_tour_stats.available_seats := get_available_seats(r_tour.tour_id);
            r_tour_stats.total_revenue := get_tour_revenue(r_tour.tour_id);
            
            v_stats(v_counter) := r_tour_stats;
        END LOOP;
        
        RETURN v_stats;
    END get_all_tour_stats;

    -- 5. Book a tour and register payment (Called by Express server)
    PROCEDURE BOOK_TOUR_PROCEDURE (
        p_first_name     IN VARCHAR2,
        p_last_name      IN VARCHAR2,
        p_email          IN VARCHAR2,
        p_phone          IN VARCHAR2,
        p_tour_id        IN NUMBER,
        p_amount         IN NUMBER,
        p_payment_method IN VARCHAR2
    ) IS
        v_customer_id NUMBER;
        v_booking_id  NUMBER;
        v_avail_seats NUMBER;
        
        -- User-defined Exception
        ex_no_seats EXCEPTION;
        ex_tour_not_found EXCEPTION;
        v_tour_exists NUMBER;
    BEGIN
        -- Verify tour exists
        SELECT COUNT(*) INTO v_tour_exists FROM TOURS WHERE tour_id = p_tour_id;
        IF v_tour_exists = 0 THEN
            RAISE ex_tour_not_found;
        END IF;

        -- 1. Register or get customer (Procedure calling another procedure)
        REGISTER_CUSTOMER_PROC(p_first_name, p_last_name, p_email, p_phone, v_customer_id);

        -- 2. Check seat availability
        v_avail_seats := get_available_seats(p_tour_id);
        IF v_avail_seats <= 0 THEN
            RAISE ex_no_seats;
        END IF;

        -- 3. Create Booking (Default status is PENDING)
        INSERT INTO BOOKINGS (customer_id, tour_id, status)
        VALUES (v_customer_id, p_tour_id, 'PENDING')
        RETURNING booking_id INTO v_booking_id;

        -- 4. Process Payment
        -- Inserting a payment will trigger the AFTER INSERT trigger to update booking status to PAID
        INSERT INTO PAYMENTS (booking_id, amount, payment_method)
        VALUES (v_booking_id, p_amount, p_payment_method);

        -- Transaction completed successfully
        COMMIT;

    EXCEPTION
        WHEN ex_tour_not_found THEN
            ROLLBACK;
            RAISE_APPLICATION_ERROR(-20002, 'Safar-kan lama heli karo. Fadlan sax ID-ga safarka.');
        WHEN ex_no_seats THEN
            ROLLBACK;
            RAISE_APPLICATION_ERROR(-20003, 'Waan ka xunnahay, safarkan kuraas ma baaqi ahayn.');
        WHEN DUP_VAL_ON_INDEX THEN
            ROLLBACK;
            RAISE_APPLICATION_ERROR(-20004, 'Macaamilka email-kan horay ayaa loogu diiwaangeliyay ballan kale.');
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE_APPLICATION_ERROR(-20000, 'Khalad aan la filayn ayaa dhacay: ' || SQLERRM);
    END BOOK_TOUR_PROCEDURE;

END TRAVEL_MGMT_PKG;
/
