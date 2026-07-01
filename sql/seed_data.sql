-- ==================================================
-- PL/SQL GROUP PROJECT: SEED DATA (10+ Rows Per Table)
-- ==================================================

-- 1. Insert seed data into TOURS (10 rows)
-- We specify IDs manually or use default sequences, let's use the sequence
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Istanbul Getaway', 'Turkey', 1200.00, 15, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Dubai Luxury Tour', 'UAE', 1800.00, 20, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Mogadishu Beach Holiday', 'Somalia', 350.00, 30, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Cairo Historical Tour', 'Egypt', 850.00, 25, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Nairobi Safari Adventure', 'Kenya', 950.00, 12, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Paris Romance Package', 'France', 2200.00, 10, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Tokyo Explorer', 'Japan', 2500.00, 15, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Kuala Lumpur Express', 'Malaysia', 1100.00, 18, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('London City Lights', 'UK', 1950.00, 8, 'ACTIVE');
INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Cape Town Adventure', 'South Africa', 1300.00, 14, 'ACTIVE');

-- 2. Insert seed data into CUSTOMERS (10 rows)
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Amran', 'Mohamed', 'amran@gmail.com', '+252615123456');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Ahmed', 'Farah', 'ahmed.farah@yahoo.com', '+252615987654');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Fatuma', 'Ali', 'fatuma.ali@gmail.com', '+252616234567');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Mustafe', 'Hassan', 'mustafe.h@gmail.com', '+252617345678');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Hassan', 'Warsame', 'hassan.warsame@hotmail.com', '+252618456789');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Leyla', 'Aden', 'leyla.aden@outlook.com', '+252619567890');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Yonis', 'Abdi', 'yonis.abdi@gmail.com', '+252615678901');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Muna', 'Osman', 'muna.o@gmail.com', '+252616789012');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Jama', 'Elmi', 'jama.elmi@gmail.com', '+252617890123');
INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES ('Sadia', 'Yusuf', 'sadia.y@gmail.com', '+252618901234');

-- 3. Insert seed data into BOOKINGS (10 rows)
-- Note: Assuming customer IDs start at 100 and tour IDs start at 1 based on default sequences
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (100, 1, SYSDATE - 5, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (101, 2, SYSDATE - 4, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (102, 3, SYSDATE - 3, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (103, 4, SYSDATE - 2, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (104, 5, SYSDATE - 1, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (105, 6, SYSDATE, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (106, 7, SYSDATE, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (107, 8, SYSDATE, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (108, 9, SYSDATE, 'PENDING');
INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status) VALUES (109, 10, SYSDATE, 'PENDING');

-- 4. Insert seed data into PAYMENTS (10 rows)
-- Note: Assuming booking IDs start at 1000. Matching booking IDs and tour price amounts.
-- These will represent PAID bookings. In triggers, we will auto-update booking status to 'PAID' or 'CONFIRMED'.
-- For now, let's insert payments.
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1000, 1200.00, 'EVC Plus');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1001, 1800.00, 'Premier Wallet');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1002, 350.00, 'e-Dahab');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1003, 850.00, 'Bank Transfer');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1004, 950.00, 'EVC Plus');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1005, 2200.00, 'e-Dahab');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1006, 2500.00, 'Premier Wallet');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1007, 1100.00, 'Bank Transfer');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1008, 1950.00, 'EVC Plus');
INSERT INTO PAYMENTS (booking_id, amount, payment_method) VALUES (1009, 1300.00, 'e-Dahab');

COMMIT;
/
