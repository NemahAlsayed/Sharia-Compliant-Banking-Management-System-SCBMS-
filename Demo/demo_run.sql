-- ============================================
-- Sharia-Compliant Banking System Demo Script
-- Runs the entire system end-to-end
-- ============================================

-- 1. Create a demo customer
INSERT INTO Customers (full_name, national_id_or_passport, date_of_birth, customer_type, email, phone_number, address, zakat_eligible, risk_profile)
VALUES ('Demo User', 'A123456789', '1990-01-01', 'Individual', 'demo@example.com', '555-1234', 'Istanbul, Türkiye', TRUE, 'Moderate')
RETURNING customer_id;

-- Assume returned customer_id = 1
-- (If different, adjust below)

-- 2. Create accounts
INSERT INTO Accounts (customer_id, account_type, account_number, balance)
VALUES 
(1, 'Wadiah', 'ACC1001', 5000),
(1, 'Qard Hasan', 'ACC1002', 2000);

-- 3. Insert transactions
INSERT INTO Transactions (account_id, transaction_type, amount, description)
VALUES
(1, 'Deposit', 2000, 'Initial deposit'),
(1, 'Withdrawal', 500, 'ATM withdrawal'),
(2, 'Deposit', 1000, 'Qard Hasan funding');

-- 4. Create a Murabaha contract
INSERT INTO MurabahaContracts (customer_id, asset_name, cost_price, selling_price, profit_margin, status)
VALUES (1, 'Laptop', 1000, 1200, 200, 'Active')
RETURNING contract_id;

-- Assume contract_id = 1
CALL generate_murabaha_payment_plan(1, 6);

-- 5. Create an Ijara contract
INSERT INTO IjaraContracts (customer_id, asset_name, rental_amount, lease_start, lease_end, status)
VALUES (1, 'Car Lease', 300, '2024-01-01', '2024-12-31', 'Active')
RETURNING ijara_id;

-- Assume ijara_id = 1
CALL generate_ijara_schedule(1);

-- 6. Create a Mudaraba investment
INSERT INTO MudarabaInvestments (customer_id, capital_contributed, rabb_al_mal_share, mudarib_share, start_date, status)
VALUES (1, 5000, 70, 30, '2024-01-01', 'Active');

-- 7. Calculate Zakat
CALL calculate_zakat(1, 2024);

-- 8. Show results
SELECT * FROM CustomerPortfolioView WHERE customer_id = 1;
SELECT * FROM ZakatCalculations WHERE customer_id = 1;
SELECT * FROM ShariahAuditLogs;
SELECT * FROM MurabahaPaymentPlan WHERE contract_id = 1;
SELECT * FROM IjaraSchedule WHERE ijara_id = 1;
