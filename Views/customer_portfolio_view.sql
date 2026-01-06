CREATE OR REPLACE VIEW CustomerPortfolioView AS
SELECT
    c.customer_id,
    c.full_name,
    c.customer_type,
    c.risk_profile,
    c.zakat_eligible,

    -- Total account balances
    COALESCE(SUM(a.balance), 0) AS total_account_balance,

    -- Murabaha summary
    COALESCE(SUM(m.selling_price), 0) AS total_murabaha_value,
    COALESCE(SUM(m.selling_price - m.cost_price), 0) AS total_murabaha_profit,

    -- Mudaraba summary
    COALESCE(SUM(md.capital_contributed), 0) AS total_mudaraba_capital,

    -- Ijara summary
    COALESCE(SUM(i.rental_amount), 0) AS total_monthly_ijara_rent,

    -- Latest zakat calculation
    (
        SELECT z.zakat_due
        FROM ZakatCalculations z
        WHERE z.customer_id = c.customer_id
        ORDER BY z.calculation_year DESC
        LIMIT 1
    ) AS latest_zakat_due

FROM Customers c
LEFT JOIN Accounts a ON c.customer_id = a.customer_id
LEFT JOIN MurabahaContracts m ON c.customer_id = m.customer_id
LEFT JOIN MudarabaInvestments md ON c.customer_id = md.customer_id
LEFT JOIN IjaraContracts i ON c.customer_id = i.customer_id

GROUP BY
    c.customer_id,
    c.full_name,
    c.customer_type,
    c.risk_profile,
    c.zakat_eligible;
