BEGIN;
CREATE FUNCTION protect_payment_history() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE inv invoice%ROWTYPE; paid numeric;
BEGIN
 IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Payment history cannot be deleted'; END IF;
 IF TG_OP='UPDATE' THEN
  IF OLD.reversed_at IS NULL AND NEW.reversed_at IS NOT NULL AND length(trim(coalesce(NEW.reversal_reason,'')))>0 AND (to_jsonb(NEW)-ARRAY['reversed_at','reversal_reason'])=(to_jsonb(OLD)-ARRAY['reversed_at','reversal_reason']) THEN RETURN NEW; END IF;
  RAISE EXCEPTION 'Payment history is immutable except for reversal';
 END IF;
 SELECT * INTO inv FROM invoice WHERE id=NEW.invoice_id AND business_id=NEW.business_id AND owner_id=NEW.owner_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Invoice ownership mismatch' USING ERRCODE='23503'; END IF;
 IF inv.state<>'issued' OR NEW.reversed_at IS NOT NULL THEN RAISE EXCEPTION 'Payment requires issued invoice'; END IF;
 SELECT coalesce(sum(amount_minor),0) INTO paid FROM invoice_payment WHERE invoice_id=NEW.invoice_id AND business_id=NEW.business_id AND owner_id=NEW.owner_id AND reversed_at IS NULL;
 IF paid+NEW.amount_minor>inv.total_minor THEN RAISE EXCEPTION 'Payment exceeds outstanding balance'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER payment_history_guard BEFORE INSERT OR UPDATE OR DELETE ON invoice_payment FOR EACH ROW EXECUTE FUNCTION protect_payment_history();
CREATE FUNCTION protect_receipt_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Receipt history is immutable'; END $$;
CREATE TRIGGER receipt_history_guard BEFORE UPDATE OR DELETE ON receipt FOR EACH ROW EXECUTE FUNCTION protect_receipt_history();
CREATE FUNCTION prevent_paid_invoice_cancellation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.state='issued' AND NEW.state='cancelled' AND EXISTS(SELECT 1 FROM invoice_payment WHERE invoice_id=OLD.id AND business_id=OLD.business_id AND owner_id=OLD.owner_id AND reversed_at IS NULL) THEN RAISE EXCEPTION 'Reverse active payments before cancellation'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER invoice_paid_cancel_guard BEFORE UPDATE ON invoice FOR EACH ROW EXECUTE FUNCTION prevent_paid_invoice_cancellation();
COMMIT;
