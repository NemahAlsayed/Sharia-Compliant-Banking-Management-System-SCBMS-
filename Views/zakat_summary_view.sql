CREATE OR REPLACE VIEW ZakatSummaryView AS
SELECT
    z.zakat_id,
    c.customer_id,
    c.full_name,
    z.calculation_year,
    z.zakatable_amount,
    z.zakat_due,
    z.calculated_at
FROM ZakatCalculations z
JOIN Customers c
    ON z.customer_id = c.customer_id
ORDER BY z.calculation_year DESC, c.full_name;
