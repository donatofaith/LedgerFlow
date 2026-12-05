BEGIN;
ALTER TABLE payslip ADD COLUMN IF NOT EXISTS revises_id uuid;
ALTER TABLE payslip ADD CONSTRAINT payslip_revision_owner_fk FOREIGN KEY(revises_id,business_id,owner_id) REFERENCES payslip(id,business_id,owner_id);
ALTER TABLE payslip ADD CONSTRAINT payslip_revision_not_self CHECK(revises_id IS NULL OR revises_id<>id);
CREATE UNIQUE INDEX payslip_revision_one_child ON payslip(revises_id) WHERE revises_id IS NOT NULL;
COMMIT;
