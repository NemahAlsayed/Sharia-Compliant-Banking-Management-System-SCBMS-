# Sharia-Compliant-Banking-Management-System-SCBMS-
A fully‑designed Islamic Finance Banking Backend built with PostgreSQL, featuring Sharia‑compliant financial products, automated Zakat calculation, Murabaha and Ijara schedules, Mudaraba investments, audit logging, and complete database integrity through constraints, triggers, and stored procedures.

This project demonstrates real‑world Islamic banking logic, clean database architecture, and production‑grade SQL engineering.
🌟 Features

    Customer Management  
    Create and manage customer profiles with risk profiles and Zakat eligibility.

    Account Management  
    Supports Wadiah, Qard Hasan, and other Sharia‑compliant account types.

    Transaction Engine  
    Handles deposits, withdrawals, transfers, and flags prohibited transactions.

    Murabaha Financing

        Asset‑backed financing

        Profit margin calculation

        Automated payment schedule generation

    Ijara Leasing

        Rental schedules

        Lease start/end tracking

        Payment status

    Mudaraba Investments

        Profit‑loss sharing

        Capital contributions

        Role‑based profit distribution

    Zakat Calculation Module  
    Automatically calculates annual Zakat based on customer balances.

    Shariah Audit Logging  
    Automatically logs any prohibited activity (e.g., interest‑based transactions).

    Views for Reporting

        Customer portfolio summary

        Zakat summary

        Contract overviews

🧱 Database Architecture

The system is built using:

    PostgreSQL

    Normalized relational schema

    Foreign key constraints

    Stored procedures

    Triggers

    Views

    Seed data for testing

This ensures data integrity, performance, and real‑world banking behavior.
🗺️ Entity‑Relationship Diagram (ERD)

Below is the full ERD describing all entities and relationships in the system:

   # erDiagram
    Customers ||--o{ Accounts : has
    Accounts ||--o{ Transactions : records
    Transactions ||--o{ ShariahAuditLogs : triggers

    Customers ||--o{ MurabahaContracts : finances
    MurabahaContracts ||--o{ MurabahaPaymentPlan : schedules

    Customers ||--o{ MudarabaInvestments : invests

    Customers ||--o{ IjaraContracts : leases
    IjaraContracts ||--o{ IjaraSchedule : payments

    Customers ||--o{ ZakatCalculations : calculates

    Customers {
        int customer_id PK
        text full_name
        text national_id_or_passport
        date date_of_birth
        text customer_type
        text email
        text phone_number
        text address
        boolean zakat_eligible
        text risk_profile
    }

    Accounts {
        int account_id PK
        int customer_id FK
        text account_type
        text account_number
        numeric balance
    }

    Transactions {
        int transaction_id PK
        int account_id FK
        text transaction_type
        numeric amount
        text description
        timestamp created_at
    }

    MurabahaContracts {
        int contract_id PK
        int customer_id FK
        text asset_name
        numeric cost_price
        numeric selling_price
        numeric profit_margin
        text status
    }

    MurabahaPaymentPlan {
        int payment_id PK
        int contract_id FK
        date due_date
        numeric amount
        text status
    }

    MudarabaInvestments {
        int investment_id PK
        int customer_id FK
        numeric capital_contributed
        int rabb_al_mal_share
        int mudarib_share
        date start_date
        text status
    }

    IjaraContracts {
        int ijara_id PK
        int customer_id FK
        text asset_name
        numeric rental_amount
        date lease_start
        date lease_end
        text status
    }

    IjaraSchedule {
        int schedule_id PK
        int ijara_id FK
        date due_date
        numeric rental_amount
        text status
    }

    ZakatCalculations {
        int zakat_id PK
        int customer_id FK
        numeric zakat_amount
        int year
        timestamp calculated_at
    }

    ShariahAuditLogs {
        int audit_id PK
        int transaction_id FK
        text violation_type
        text details
        timestamp logged_at
    }

🏗️ System Architecture

The Sharia‑Compliant Banking Management System (SCBMS) is built using a layered, modular architecture that separates data storage, business logic, automation, and future API capabilities. This structure mirrors real‑world banking systems and ensures scalability, maintainability, and clear responsibility boundaries.
📌 1. Database Layer (PostgreSQL)

This is the foundation of the system. It contains:

    Core tables  
    Customers, Accounts, Transactions, MurabahaContracts, IjaraContracts, MudarabaInvestments, ZakatCalculations, and supporting schedule tables.

    Constraints  
    Primary keys, foreign keys, unique constraints, and CHECK rules enforce data integrity and Shariah‑compliant rules.

    Indexes  
    Improve performance for queries on customer accounts, contracts, and transactions.

This layer ensures that all financial data is stored safely, consistently, and efficiently.
📌 2. Stored Procedures (Business Logic Layer)

All complex Islamic finance logic is implemented as stored procedures, including:

    calculate_zakat()  
    Computes annual Zakat based on customer balances and eligibility.

    generate_murabaha_payment_plan()  
    Creates installment schedules for Murabaha financing.

    generate_ijara_schedule()  
    Generates rental payment timelines for Ijara leases.

    profit_distribution()  
    Handles Mudaraba profit‑loss sharing.

These procedures encapsulate business rules and ensure consistent behavior across the system.
📌 3. Triggers (Automation Layer)

Triggers enforce real‑time Shariah compliance and system automation:

    audit_prohibited_transactions  
    Logs any transaction that violates Islamic finance rules.

    update_account_balance  
    Automatically updates account balances after transactions.

    log_shariah_violations  
    Records any detected violations for Shariah board review.

Triggers ensure the system reacts instantly to events without requiring manual intervention.
📌 4. Views (Reporting Layer)

Views provide pre‑built reporting and analytics:

    CustomerPortfolioView  
    Shows a customer’s full financial profile (accounts, contracts, investments).

    ZakatSummaryView  
    Displays Zakat calculations per year.

    ContractOverviewView  
    Summarizes Murabaha, Ijara, and Mudaraba contracts.

These views make it easy to build dashboards, reports, or API endpoints.
📌 5. Future API Layer (Planned)

The architecture is designed to support a future REST API, including:

    Authentication & role‑based access

    Customer and account endpoints

    Contract management endpoints

    Zakat and audit reporting endpoints

    Integration with mobile or web apps

This forward‑looking design shows scalability and real‑world applicability.
📊 Architecture Diagram
flowchart TD

    subgraph API["Future API Layer (Planned)"]
        A1["REST API Endpoints"]
        A2["Authentication & Roles"]
        A3["Business Logic Layer"]
    end

    subgraph DB["Database Layer (PostgreSQL)"]
        D1["Tables<br/>Customers, Accounts, Transactions,<br/>Murabaha, Ijara, Mudaraba, Zakat"]
        D2["Constraints<br/>PKs, FKs, CHECK, UNIQUE"]
        D3["Indexes"]
    end

    subgraph PROC["Stored Procedures"]
        P1["calculate_zakat()"]
        P2["generate_murabaha_payment_plan()"]
        P3["generate_ijara_schedule()"]
        P4["profit_distribution()"]
    end

    subgraph TRIG["Triggers"]
        T1["audit_prohibited_transactions"]
        T2["update_account_balance"]
        T3["log_shariah_violations"]
    end

    subgraph VIEW["Views"]
        V1["CustomerPortfolioView"]
        V2["ZakatSummaryView"]
        V3["ContractOverviewView"]
    end

    API --> DB
    API --> PROC
    API --> VIEW

    PROC --> DB
    TRIG --> DB
    VIEW --> DB

    DB --> TRIG
    DB --> PROC
    DB --> VIEW


🚀 How to Run This Project (GitHub Codespaces)
# 1. Start PostgreSQL inside Codespaces
sudo service postgresql start
# 2. Switch to the postgres user
sudo su postgres
# 3. Enter PostgreSQL shell
psql
# 4. Create and connect to the database
CREATE DATABASE islamic_finance; \c islamic_finance;
# 5. Load the schema and seed data
\i /workspaces/Sharia-Compliant-Banking-Management-System-SCBMS-/Schema/create_tables.sql;
\i /workspaces/Sharia-Compliant-Banking-Management-System-SCBMS-/Schema/constraints.sql;
\i /workspaces/Sharia-Compliant-Banking-Management-System-SCBMS-/Schema/seed_data.sql;

🧪 Testing the System
# Check tables
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

# Run sample queries
SELECT * FROM Customers; 
SELECT * FROM Accounts; 
SELECT * FROM Transactions;

# Generate Murabaha payment plan
CALL generate_murabaha_payment_plan(1, 12);

# Generate Ijara schedule
CALL generate_ijara_schedule(1);

# Calculate Zakat
CALL calculate_zakat(1, 2024);

# Check Shariah audit logs
SELECT * FROM ShariahAuditLogs;

🕌 Shariah Compliance Logic

This system enforces Islamic finance principles:

    No Riba (interest)  
    Any interest‑based transaction is automatically logged as a violation.

    Asset‑backed financing  
    Murabaha and Ijara require real assets.

    Profit‑loss sharing  
    Mudaraba investments distribute profits based on agreed ratios.

    Zakat calculation  
    Automatically computes annual Zakat for eligible customers.

    Audit trail  
    Every violation is recorded for Shariah board review.

    ▶️ Demo: Run the Entire System End‑to‑End

This project includes a full demo script that showcases the entire Sharia‑Compliant Banking System in action.
It automatically:

    Creates a customer

    Opens accounts

    Inserts transactions

    Creates Murabaha, Ijara, and Mudaraba contracts

    Generates payment schedules

    Calculates Zakat

    Displays portfolio summaries

    Shows Shariah audit logs

This is the fastest way to understand how the system works.
📁 Demo Script Location
/Demo/demo_run.sql

▶️ How to Run the Demo

Inside PostgreSQL:
\c islamic_finance; \i /workspaces/Sharia-Compliant-Banking-Management-System-SCBMS-/Demo/demo_run.sql; 


You will see output for:

    Customer creation

    Account balances

    Murabaha payment plan

    Ijara rental schedule

    Mudaraba investment

    Zakat calculation

    Shariah audit logs

    Portfolio summary

This demonstrates the full workflow of an Islamic banking backend in a single execution.

📈 Future Enhancements (Roadmap)

    REST API layer (Node.js / Python FastAPI)

    Authentication & role‑based access

    Admin dashboard for contract management

    Machine‑learning risk scoring

    Mobile banking app integration

    Automated financial reporting

    Multi‑currency support

🤝 Contributions

Contributions, issues, and feature requests are welcome.
Feel free to fork the project and submit a pull request.

🌐 Interactive Database Interface (GitHub Pages)

A dark-themed, read-only web dashboard is available in the `/docs` folder. It visualizes seed
snapshot data from the SCBMS schema and pairs each Islamic-finance operation with the exact
SQL procedure, view, or trigger that powers it — no PostgreSQL connection required.

Sections:

- **Overview** — portfolio stats (customers, accounts, balances, active contracts)
- **Customers / Accounts & Flows** — searchable tables, top balances, transaction mix
- **Murabaha Engine** — pick a contract and installment term to generate a live payment
  plan, shown next to `Procedures/murabaha_payment_plan.sql`
- **Mudaraba Engine** — simulate profit distribution between Rabb al-Mal and Mudarib,
  shown next to `Procedures/calculate_mudarbah_profit.sql`
- **Ijara Engine** — generate a monthly rental schedule, shown next to
  `Procedures/generate_ijara_schedule.sql`
- **Zakat Engine** — computes 2.5% zakat on wadiah/mudaraba-savings balances per customer,
  shown next to `Procedures/calculate_zakat.sql` and `Views/zakat_summary_view.sql`
- **Shariah Audit** — runs a client-side mirror of `Triggers/shariah_audit_trigger.sql` against
  a sample transaction to flag Shariah violations (negative amounts, prohibited types)

The UI uses a custom dark palette (`#013026`, `#014760`, `#107e57`, `#a1ce3f`, `#cbe58e`) with a
sticky sidebar nav, glassmorphic panels, and syntax-highlighted SQL code blocks.

Files:

- `/docs/index.html`
- `/docs/styles.css`
- `/docs/app.js`
- `/docs/data/scbms_snapshot.json`

Publish on GitHub Pages:

1. Commit and push the `docs` folder to the `main` branch.
2. Open your repository on GitHub.
3. Go to **Settings** → **Pages**.
4. Under **Build and deployment**, select:
    - **Source**: Deploy from a branch
    - **Branch**: `main`
    - **Folder**: `/docs`
5. Save and wait for deployment.

Your site URL will be:

`https://<your-github-username>.github.io/Sharia-Compliant-Banking-Management-System-SCBMS-/`