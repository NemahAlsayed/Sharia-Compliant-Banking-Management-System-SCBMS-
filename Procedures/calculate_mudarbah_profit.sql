CREATE OR REPLACE PROCEDURE calculate_mudaraba_profit(p_investment_id INT, p_total_profit NUMERIC)
LANGUAGE plpgsql
AS $$
DECLARE
    v_rabb_share NUMERIC;
    v_mudarib_share NUMERIC;
    v_rabb_percentage NUMERIC;
    v_mudarib_percentage NUMERIC;
BEGIN
    -- Get profit-sharing ratios
    SELECT rabb_al_mal_share, mudarib_share
    INTO v_rabb_percentage, v_mudarib_percentage
    FROM MudarabaInvestments
    WHERE investment_id = p_investment_id;

    -- Calculate shares
    v_rabb_share := p_total_profit * (v_rabb_percentage / 100);
    v_mudarib_share := p_total_profit * (v_mudarib_percentage / 100);

    -- Insert profit distribution transactions
    INSERT INTO Transactions (account_id, transaction_type, amount, description)
    VALUES
    ((SELECT account_id FROM Accounts WHERE customer_id =
        (SELECT customer_id FROM MudarabaInvestments WHERE investment_id = p_investment_id)
     LIMIT 1),
     'profit_distribution',
     v_rabb_share,
     'Rabb al-mal profit share');

    INSERT INTO Transactions (account_id, transaction_type, amount, description)
    VALUES
    ((SELECT account_id FROM Accounts WHERE customer_id =
        (SELECT customer_id FROM MudarabaInvestments WHERE investment_id = p_investment_id)
     LIMIT 1),
     'profit_distribution',
     v_mudarib_share,
     'Mudarib profit share');
END;
$$;
