SET search_path TO islamic_finance;

-- ============================================================
-- 1. CUSTOMERS
-- ============================================================

INSERT INTO Customers (full_name, national_id_or_passport, date_of_birth, customer_type, email, phone_number, address, zakat_eligible, risk_profile)
VALUES
('Ahmed Yılmaz', 'TR12345678', '1985-04-12', 'individual', 'ahmed@example.com', '+90 555 111 2233', 'Kadıköy, Istanbul', TRUE, 'balanced'),
('Fatma Demir', 'TR87654321', '1990-09-22', 'individual', 'fatma@example.com', '+90 555 222 3344', 'Üsküdar, Istanbul', TRUE, 'conservative'),
('Al Noor Trading Ltd.', 'CRN998877', '2005-01-01', 'corporate', 'info@alnoor.com', '+90 212 555 6677', 'Başakşehir, Istanbul', FALSE, 'aggressive'),
('Omar Khalid', 'TR44556677', '1982-07-15', 'individual', 'omar.khalid@example.com', '+90 555 333 4455', 'Beşiktaş, Istanbul', TRUE, 'balanced'),
('Sara Al‑Hassan', 'TR99887766', '1995-12-03', 'individual', 'sara.hassan@example.com', '+90 555 444 5566', 'Fatih, Istanbul', TRUE, 'aggressive'),
('Golden Crescent Foods', 'CRN556677', '2010-01-01', 'corporate', 'contact@goldencrescent.com', '+90 212 888 9900', 'Esenler, Istanbul', FALSE, 'conservative'),
('Mehmet Kaya', 'TR11223344', '1978-03-09', 'individual', 'mehmet.kaya@example.com', '+90 555 666 7788', 'Ataşehir, Istanbul', TRUE, 'balanced');

-- ============================================================
-- 2. ACCOUNTS
-- ============================================================

INSERT INTO Accounts (customer_id, account_type, account_number, balance)
VALUES
(1, 'wadiah', 'WAD-1001', 5000.00),
(1, 'mudaraba_savings', 'MUD-1001', 12000.00),
(2, 'wadiah', 'WAD-2001', 3000.00),
(3, 'investment', 'INV-3001', 50000.00),

(4, 'wadiah', 'WAD-4001', 8500.00),
(4, 'mudaraba_savings', 'MUD-4001', 22000.00),
(5, 'wadiah', 'WAD-5001', 12000.00),
(6, 'investment', 'INV-6001', 150000.00),
(7, 'wadiah', 'WAD-7001', 4500.00),
(7, 'mudaraba_savings', 'MUD-7001', 9000.00);

-- ============================================================
-- 3. MURABAHA CONTRACTS
-- ============================================================

INSERT INTO MurabahaContracts (customer_id, asset_name, cost_price, selling_price, profit_margin)
VALUES
(1, 'Laptop (Dell XPS 15)', 20000.00, 23000.00, 3000.00),
(2, 'Toyota Corolla 2020', 350000.00, 380000.00, 30000.00),

(4, 'MacBook Pro 16"', 60000.00, 66000.00, 6000.00),
(5, 'Hyundai i20 2021', 280000.00, 305000.00, 25000.00),
(7, 'Restaurant Kitchen Equipment', 95000.00, 110000.00, 15000.00);

-- ============================================================
-- 4. MUDARABA INVESTMENTS
-- ============================================================

INSERT INTO MudarabaInvestments (customer_id, capital_contributed, rabb_al_mal_share, mudarib_share, start_date)
VALUES
(1, 10000.00, 70, 30, '2024-01-01'),
(3, 50000.00, 60, 40, '2024-03-01'),

(4, 15000.00, 65, 35, '2024-02-01'),
(6, 200000.00, 70, 30, '2024-01-10'),
(7, 5000.00, 60, 40, '2024-03-15');

-- ============================================================
-- 5. IJARA CONTRACTS
-- ============================================================

INSERT INTO IjaraContracts (customer_id, asset_name, rental_amount, lease_start, lease_end)
VALUES
(2, 'Office Printer Lease', 1500.00, '2024-02-01', '2025-02-01'),
(3, 'Delivery Van Lease', 8000.00, '2024-01-15', '2025-01-15'),

(4, 'Office Desk & Chair Set', 900.00, '2024-03-01', '2025-03-01'),
(5, 'Delivery Scooter Lease', 2500.00, '2024-01-20', '2025-01-20'),
(6, 'Warehouse Storage Unit', 12000.00, '2024-02-10', '2025-02-10');

-- ============================================================
-- 6. TRANSACTIONS
-- ============================================================

INSERT INTO Transactions (account_id, transaction_type, amount, description)
VALUES
(1, 'deposit', 2000.00, 'Initial deposit'),
(2, 'profit_distribution', 500.00, 'Mudaraba profit'),
(3, 'withdrawal', 1000.00, 'Cash withdrawal'),
(4, 'murabaha_payment', 5000.00, 'Murabaha installment payment'),

(4, 'deposit', 3000.00, 'Monthly salary deposit'),
(5, 'withdrawal', 1500.00, 'ATM withdrawal'),
(6, 'profit_distribution', 2500.00, 'Quarterly mudaraba profit'),
(7, 'murabaha_payment', 5500.00, 'Murabaha installment'),
(8, 'ijara_rental', 900.00, 'Monthly Ijara rental'),
(9, 'deposit', 10000.00, 'Corporate deposit'),
(10, 'withdrawal', 2000.00, 'Cash withdrawal'),
(11, 'profit_distribution', 750.00, 'Mudaraba profit payout');
