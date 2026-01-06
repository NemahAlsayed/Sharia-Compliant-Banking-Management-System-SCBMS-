-- ============================================================
-- Sharia-Compliant Banking Database (PostgreSQL)
-- Constraints: Foreign Keys, Checks, Indexes
-- ============================================================

SET search_path TO islamic_finance;

-- ============================================================
-- 1. FOREIGN KEYS
-- ============================================================

ALTER TABLE Accounts
ADD CONSTRAINT fk_accounts_customer
FOREIGN KEY (customer_id) REFERENCES Customers(customer_id);

ALTER TABLE Transactions
ADD CONSTRAINT fk_transactions_account
FOREIGN KEY (account_id) REFERENCES Accounts(account_id);

ALTER TABLE MurabahaContracts
ADD CONSTRAINT fk_murabaha_customer
FOREIGN KEY (customer_id) REFERENCES Customers(customer_id);

ALTER TABLE MudarabaInvestments
ADD CONSTRAINT fk_mudaraba_customer
FOREIGN KEY (customer_id) REFERENCES Customers(customer_id);

ALTER TABLE IjaraContracts
ADD CONSTRAINT fk_ijara_customer
FOREIGN KEY (customer_id) REFERENCES Customers(customer_id);

-- ============================================================
-- 2. CHECK CONSTRAINTS (Shariah Compliance)
-- ============================================================

-- No negative balances
ALTER TABLE Accounts
ADD CONSTRAINT chk_account_balance CHECK (balance >= 0);

-- Mudaraba shares must total 100%
ALTER TABLE MudarabaInvestments
ADD CONSTRAINT chk_mudaraba_shares CHECK (
    rabb_al_mal_share + mudarib_share = 100
);

-- Murabaha selling price must exceed cost price
ALTER TABLE MurabahaContracts
ADD CONSTRAINT chk_murabaha_pricing CHECK (
    selling_price >= cost_price
);

-- Ijara rental must be positive
ALTER TABLE IjaraContracts
ADD CONSTRAINT chk_ijara_rental CHECK (
    rental_amount > 0
);

-- No negative transaction amounts
ALTER TABLE Transactions
ADD CONSTRAINT chk_transaction_amount CHECK (amount >= 0);

-- ============================================================
-- 3. INDEXES (Performance Optimization)
-- ============================================================

-- Customers
CREATE INDEX idx_customers_status ON Customers(status);

-- Accounts
CREATE INDEX idx_accounts_customer ON Accounts(customer_id);
CREATE INDEX idx_accounts_status ON Accounts(status);

-- Transactions
CREATE INDEX idx_transactions_account ON Transactions(account_id);
CREATE INDEX idx_transactions_type ON Transactions(transaction_type);

-- Contracts
CREATE INDEX idx_murabaha_customer ON MurabahaContracts(customer_id);
CREATE INDEX idx_mudaraba_customer ON MudarabaInvestments(customer_id);
CREATE INDEX idx_ijara_customer ON IjaraContracts(customer_id);
