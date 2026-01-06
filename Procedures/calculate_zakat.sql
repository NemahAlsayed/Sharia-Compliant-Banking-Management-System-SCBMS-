CREATE OR REPLACE PROCEDURE calculate_zakat(p_customer_id INT, p_year INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_total_balance NUMERIC(18,2);
    v_zakat_due NUMERIC(18,2);
BEGIN
    -- Sum zakatable balances (example: all accounts except investment accounts)
    SELECT COALESCE(SUM(balance), 0)
    INTO v_total_balance
    FROM Accounts
    WHERE customer_id = p_customer_id
      AND account_type IN ('wadiah', 'mudaraba_savings');

    -- Calculate zakat (2.5%)
    v_zakat_due := ROUND(v_total_balance * 0.025, 2);

    -- Insert into ZakatCalculations table
    INSERT INTO ZakatCalculations (customer_id, calculation_year, zakatable_amount, zakat_due)
    VALUES (p_customer_id, p_year, v_total_balance, v_zakat_due);
END;
$$;
