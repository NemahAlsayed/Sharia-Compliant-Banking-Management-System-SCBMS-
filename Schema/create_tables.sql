-- ============================================================
-- Sharia-Compliant Banking Database (PostgreSQL)
-- Core Schema: Customers, Accounts, Contracts, Transactions
-- ============================================================

CREATE SCHEMA IF NOT EXISTS islamic_finance;
SET search_path TO islamic_finance;

-- ============================================================
-- 1. CUSTOMERS
-- ============================================================

CREATE TABLE Customers (
    customer_id SERIAL PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    national_id_or_passport VARCHAR(50) UNIQUE NOT NULL,
    date_of_birth DATE NOT NULL,
    customer_type VARCHAR(20) CHECK (customer_type IN ('individual', 'corporate')),

    email VARCHAR(120),
    phone_number VARCHAR(30),
    address TEXT,

    zakat_eligible BOOLEAN DEFAULT TRUE,
    risk_profile VARCHAR(20) CHECK (risk_profile IN ('conservative', 'balanced', 'aggressive')) DEFAULT 'balanced',
    shariah_status VARCHAR(20) CHECK (shariah_status IN ('compliant', 'under_review')) DEFAULT 'compliant',

    customer_since DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) CHECK (status IN ('active', 'dormant', 'blacklisted')) DEFAULT 'active',

    kyc_last_reviewed DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 2. ACCOUNTS (Wadiah, Mudaraba Savings, Investment Accounts)
-- ============================================================

CREATE TABLE Accounts (
    account_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES Customers(customer_id),
    account_type VARCHAR(30) CHECK (account_type IN ('wadiah', 'mudaraba_savings', 'investment')),
    account_number VARCHAR(30) UNIQUE NOT NULL,
    balance NUMERIC(18,2) DEFAULT 0.00,

    opened_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) CHECK (status IN ('active', 'closed', 'frozen')) DEFAULT 'active'
);

-- ============================================================
-- 3. TRANSACTIONS (No Interest Fields Allowed)
-- ============================================================

CREATE TABLE Transactions (
    transaction_id SERIAL PRIMARY KEY,
    account_id INT NOT NULL REFERENCES Accounts(account_id),
    transaction_type VARCHAR(20) CHECK (transaction_type IN ('deposit', 'withdrawal', 'profit_distribution', 'murabaha_payment', 'ijara_rental')),
    amount NUMERIC(18,2) NOT NULL CHECK (amount >= 0),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 4. MURABAHA CONTRACTS (Cost-Plus Financing)
-- ============================================================

CREATE TABLE MurabahaContracts (
    contract_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES Customers(customer_id),
    asset_name VARCHAR(200) NOT NULL,
    cost_price NUMERIC(18,2) NOT NULL,
    selling_price NUMERIC(18,2) NOT NULL,
    profit_margin NUMERIC(18,2) NOT NULL,
    contract_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(20) CHECK (status IN ('active', 'completed', 'defaulted')) DEFAULT 'active'
);

-- ============================================================
-- 5. MUDARABA INVESTMENTS (Profit-Sharing)
-- ============================================================

CREATE TABLE MudarabaInvestments (
    investment_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES Customers(customer_id),
    capital_contributed NUMERIC(18,2) NOT NULL,
    rabb_al_mal_share NUMERIC(5,2) NOT NULL CHECK (rabb_al_mal_share BETWEEN 0 AND 100),
    mudarib_share NUMERIC(5,2) NOT NULL CHECK (mudarib_share BETWEEN 0 AND 100),
    start_date DATE DEFAULT CURRENT_DATE,
    end_date DATE,
    status VARCHAR(20) CHECK (status IN ('active', 'closed')) DEFAULT 'active'
);

-- ============================================================
-- 6. IJARA CONTRACTS (Leasing)
-- ============================================================

CREATE TABLE IjaraContracts (
    ijara_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES Customers(customer_id),
    asset_name VARCHAR(200) NOT NULL,
    rental_amount NUMERIC(18,2) NOT NULL,
    lease_start DATE NOT NULL,
    lease_end DATE NOT NULL,
    status VARCHAR(20) CHECK (status IN ('active', 'completed', 'terminated')) DEFAULT 'active'
);

-- ============================================================
-- 7. IJARA SCHEDULE
-- ============================================================
CREATE TABLE IjaraSchedule (
    schedule_id SERIAL PRIMARY KEY,
    ijara_id INT NOT NULL REFERENCES IjaraContracts(ijara_id),
    payment_number INT NOT NULL,
    payment_date DATE NOT NULL,
    rental_amount NUMERIC(18,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'upcoming'
);

-- ============================================================
-- 8. MURABAHA PAYMENT PLAN
-- ============================================================
CREATE TABLE MurabahaPaymentPlan (
    plan_id SERIAL PRIMARY KEY,
    contract_id INT NOT NULL REFERENCES MurabahaContracts(contract_id),
    payment_number INT NOT NULL,
    payment_date DATE NOT NULL,
    installment_amount NUMERIC(18,2) NOT NULL,
    remaining_balance NUMERIC(18,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'upcoming'
);

-- ============================================================
-- 9. ZAKAT CALCULATIONS
-- ============================================================
CREATE TABLE ZakatCalculations (
    zakat_id SERIAL PRIMARY KEY,
    customer_id INT NOT NULL REFERENCES Customers(customer_id),
    calculation_year INT NOT NULL,
    zakatable_amount NUMERIC(18,2) NOT NULL,
    zakat_due NUMERIC(18,2) NOT NULL,
    calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- 10. SHARIAH AUDIT LOGS
-- ============================================================
CREATE TABLE ShariahAuditLogs (
    audit_id SERIAL PRIMARY KEY,
    event_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    table_name VARCHAR(100),
    record_id INT,
    violation_type VARCHAR(200),
    details TEXT
);
