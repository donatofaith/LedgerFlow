BEGIN;
ALTER TABLE invoice ADD COLUMN revises_id uuid;
ALTER TABLE invoice ADD CONSTRAINT invoice_revision_owner_fk FOREIGN KEY(revises_id,business_id,owner_id) REFERENCES invoice(id,business_id,owner_id);
ALTER TABLE invoice ADD CONSTRAINT invoice_revision_not_self CHECK(revises_id IS NULL OR revises_id<>id);
CREATE UNIQUE INDEX invoice_revision_one_child ON invoice(revises_id) WHERE revises_id IS NOT NULL;
CREATE FUNCTION protect_invoice_history() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF TG_OP='DELETE' THEN
  IF OLD.state<>'draft' THEN RAISE EXCEPTION 'Issued invoices cannot be deleted'; END IF;
  RETURN OLD;
 END IF;
 IF OLD.state<>'draft' AND NOT (OLD.state='issued' AND NEW.state='cancelled' AND NEW.cancelled_at IS NOT NULL AND (to_jsonb(NEW)-ARRAY['state','cancelled_at','updated_at'])=(to_jsonb(OLD)-ARRAY['state','cancelled_at','updated_at'])) THEN
  RAISE EXCEPTION 'Issued invoice history is immutable';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER invoice_history_guard BEFORE UPDATE OR DELETE ON invoice FOR EACH ROW EXECUTE FUNCTION protect_invoice_history();
COMMIT;
