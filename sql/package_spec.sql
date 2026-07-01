CREATE OR REPLACE PACKAGE TRAVEL_MGMT_PKG AS

    -- Custom Record Type for Tour Statistics (Demonstrates PL/SQL Records)
    TYPE tour_stats_rec IS RECORD (
        tour_id NUMBER,
        tour_name VARCHAR2(100),
        destination VARCHAR2(100),
        booked_seats NUMBER,
        available_seats NUMBER,
        total_revenue NUMBER
    );

    -- Custom Collection Type (Nested Table) (Demonstrates PL/SQL Collections)
    TYPE tour_stats_table IS TABLE OF tour_stats_rec;

    -- 1. Procedure to register or get an existing customer
    PROCEDURE REGISTER_CUSTOMER_PROC (
        p_first_name IN VARCHAR2,
        p_last_name  IN VARCHAR2,
        p_email      IN VARCHAR2,
        p_phone      IN VARCHAR2,
        p_customer_id OUT NUMBER
    );

    -- 2. Procedure to book a tour and make a payment (Called by Express server)
    PROCEDURE BOOK_TOUR_PROCEDURE (
        p_first_name     IN VARCHAR2,
        p_last_name      IN VARCHAR2,
        p_email          IN VARCHAR2,
        p_phone          IN VARCHAR2,
        p_tour_id        IN NUMBER,
        p_amount         IN NUMBER,
        p_payment_method IN VARCHAR2
    );

    -- 3. Function to compute total revenue for a tour
    FUNCTION get_tour_revenue(p_tour_id IN NUMBER) RETURN NUMBER;

    -- 4. Function to compute available seats for a tour
    FUNCTION get_available_seats(p_tour_id IN NUMBER) RETURN NUMBER;

    -- 5. Function to retrieve statistics for all tours (Demonstrates Collection return)
    FUNCTION get_all_tour_stats RETURN tour_stats_table;

END TRAVEL_MGMT_PKG;
/
