CREATE OR REPLACE PROCEDURE generate_ijara_schedule(p_ijara_id INT)
LANGUAGE plpgsql
AS $$
DECLARE
    v_start DATE;
    v_end DATE;
    v_rental NUMERIC(18,2);
    v_months INT;
    v_counter INT := 1;
    v_date DATE;
BEGIN
    -- Fetch contract details
    SELECT lease_start, lease_end, rental_amount
    INTO v_start, v_end, v_rental
    FROM IjaraContracts
    WHERE ijara_id = p_ijara_id;

    -- Calculate number of months
    v_months := DATE_PART('year', AGE(v_end, v_start)) * 12 +
                DATE_PART('month', AGE(v_end, v_start)) + 1;

    v_date := v_start;

    -- Generate schedule
    WHILE v_counter <= v_months LOOP
        INSERT INTO IjaraSchedule (ijara_id, payment_number, payment_date, rental_amount)
        VALUES (p_ijara_id, v_counter, v_date, v_rental);

        v_date := v_date + INTERVAL '1 month';
        v_counter := v_counter + 1;
    END LOOP;
END;
$$;
