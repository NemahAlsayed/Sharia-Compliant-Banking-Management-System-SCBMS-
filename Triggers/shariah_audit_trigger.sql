CREATE OR REPLACE FUNCTION shariah_audit_function()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_violation TEXT;
BEGIN
    -- 1. Negative transaction amounts
    IF NEW.amount < 0 THEN
        v_violation := 'Negative transaction amount (not allowed in Shariah)';
        
        INSERT INTO ShariahAuditLogs (table_name, record_id, violation_type, details)
        VALUES ('Transactions', NEW.transaction_id, 'Negative Amount', v_violation);
    END IF;

    -- 2. Prohibited transaction types
    IF NEW.transaction_type NOT IN ('deposit', 'withdrawal', 'profit_distribution', 'murabaha_payment', 'ijara_rental') THEN
        v_violation := 'Prohibited transaction type: ' || NEW.transaction_type;

        INSERT INTO ShariahAuditLogs (table_name, record_id, violation_type, details)
        VALUES ('Transactions', NEW.transaction_id, 'Invalid Transaction Type', v_violation);
    END IF;

    -- 3. Murabaha payment exceeding selling price
    IF NEW.transaction_type = 'murabaha_payment' THEN
        PERFORM 1 FROM MurabahaContracts
        WHERE contract_id = (
            SELECT contract_id
            FROM MurabahaPaymentPlan
            WHERE plan_id = NEW.transaction_id
        )
        AND selling_price < NEW.amount;

        IF FOUND THEN
            v_violation := 'Murabaha payment exceeds selling price';

            INSERT INTO ShariahAuditLogs (table_name, record_id, violation_type, details)
            VALUES ('Transactions', NEW.transaction_id, 'Murabaha Overpayment', v_violation);
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

 -- ============================================================ 
 -- Shariah Audit Trigger 
 -- ============================================================
CREATE TRIGGER shariah_audit_trigger
AFTER INSERT OR UPDATE ON Transactions
FOR EACH ROW
EXECUTE FUNCTION shariah_audit_function();
