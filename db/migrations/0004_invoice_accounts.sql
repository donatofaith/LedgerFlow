BEGIN;
ALTER TABLE business_payment_account ADD CONSTRAINT payment_account_scope_unique UNIQUE (id,business_id,owner_id);
ALTER TABLE invoice ADD COLUMN payment_account_id uuid;
ALTER TABLE invoice ADD CONSTRAINT invoice_payment_account_scope_fk FOREIGN KEY(payment_account_id,business_id,owner_id) REFERENCES business_payment_account(id,business_id,owner_id);
COMMIT;
