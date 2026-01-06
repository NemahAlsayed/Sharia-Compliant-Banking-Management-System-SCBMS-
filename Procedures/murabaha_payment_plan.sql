CREATE OR REPLACE PROCEDURE generate_murabaha_payment_plan(
    p_contract_id INT,
    p_months INT
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_cost NUMERIC(18,2);
    v_selling NUMERIC(18,2);
    v_installment NUMERIC(18,2);
    v_remaining NUMERIC(18,2);
    v_start DATE;
    v_counter INT := 1;
    v_date DATE;
BEGIN
    -- Fetch contract details
    SELECT cost_price, selling_price, contract_date
    INTO v_cost, v_selling, v_start
    FROM MurabahaContracts
    WHERE contract_id = p_contract_id;

    -- Calculate installment amount
    v_installment := ROUND(v_selling / p_months, 2);
    v_remaining := v_selling;
    v_date := v_start;

    -- Generate monthly schedule
    WHILE v_counter <= p_months LOOP

        INSERT INTO MurabahaPaymentPlan (
            contract_id,
            payment_number,
            payment_date,
            installment_amount,
            remaining_balance
        )
        VALUES (
            p_contract_id,
            v_counter,
            v_date,
            v_installment,
            v_remaining - v_installment
        );

        -- Update remaining balance
        v_remaining := v_remaining - v_installment;

        -- Move to next month
        v_date := v_date + INTERVAL '1 month';
        v_counter := v_counter + 1;
    END LOOP;
END;
$$;
