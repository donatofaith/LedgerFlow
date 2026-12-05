BEGIN;
CREATE TABLE IF NOT EXISTS employee (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL, owner_id text NOT NULL,
 name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 200), staff_id text NOT NULL CHECK(length(trim(staff_id)) BETWEEN 1 AND 80),
 email text NOT NULL DEFAULT '', phone text NOT NULL DEFAULT '', address text NOT NULL DEFAULT '', job_title text NOT NULL DEFAULT '', department text NOT NULL DEFAULT '',
 employment_type text NOT NULL DEFAULT '', start_date date, employment_status text NOT NULL DEFAULT 'active' CHECK(employment_status IN ('active','inactive','terminated')),
 salary_minor bigint NOT NULL DEFAULT 0 CHECK(salary_minor BETWEEN 0 AND 9000000000000000), currency char(3) NOT NULL CHECK(currency ~ '^[A-Z]{3}$'),
 bank_name text NOT NULL DEFAULT '', account_holder text NOT NULL DEFAULT '', account_number text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '',
 archived_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(business_id,owner_id) REFERENCES business(id,owner_id), UNIQUE(id,business_id,owner_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS employee_staff_id_unique ON employee(business_id,lower(staff_id));
CREATE INDEX IF NOT EXISTS employee_business_idx ON employee(business_id,owner_id);
CREATE TABLE IF NOT EXISTS payslip (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL, owner_id text NOT NULL, employee_id uuid NOT NULL,
 number text, currency char(3) NOT NULL CHECK(currency ~ '^[A-Z]{3}$'), period_type text NOT NULL CHECK(period_type IN ('weekly','monthly','custom')),
 period_start date NOT NULL, period_end date NOT NULL CHECK(period_end>=period_start), payment_date date NOT NULL,
 basic_minor bigint NOT NULL CHECK(basic_minor>=0), earnings jsonb NOT NULL CHECK(jsonb_typeof(earnings)='array'), deductions jsonb NOT NULL CHECK(jsonb_typeof(deductions)='array'),
 gross_minor bigint NOT NULL CHECK(gross_minor>=basic_minor AND gross_minor<=9000000000000000), deduction_minor bigint NOT NULL CHECK(deduction_minor>=0), net_minor bigint NOT NULL CHECK(net_minor=gross_minor-deduction_minor AND net_minor>=0),
 notes text NOT NULL DEFAULT '', state text NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','issued','cancelled')),
 snapshot jsonb, issued_at timestamptz, cancelled_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(business_id,owner_id) REFERENCES business(id,owner_id), FOREIGN KEY(employee_id,business_id,owner_id) REFERENCES employee(id,business_id,owner_id),
 UNIQUE(business_id,number), UNIQUE(id,business_id,owner_id),
 CHECK((state='draft' AND number IS NULL AND snapshot IS NULL AND issued_at IS NULL AND cancelled_at IS NULL) OR (state='issued' AND number IS NOT NULL AND snapshot IS NOT NULL AND issued_at IS NOT NULL AND cancelled_at IS NULL) OR (state='cancelled' AND number IS NOT NULL AND snapshot IS NOT NULL AND issued_at IS NOT NULL AND cancelled_at IS NOT NULL))
);
CREATE INDEX IF NOT EXISTS payslip_business_idx ON payslip(business_id,owner_id,created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS payslip_issued_period_unique ON payslip(business_id,employee_id,period_start,period_end) WHERE state='issued';
CREATE OR REPLACE FUNCTION protect_issued_payslip() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.state <> 'draft' THEN
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'Issued payslips cannot be deleted'; END IF;
  IF OLD.state='issued' AND NEW.state='cancelled' AND NEW.cancelled_at IS NOT NULL AND (to_jsonb(NEW)-ARRAY['state','cancelled_at','updated_at'])=(to_jsonb(OLD)-ARRAY['state','cancelled_at','updated_at']) THEN RETURN NEW; END IF;
  RAISE EXCEPTION 'Issued payslips are immutable';
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER payslip_history_guard BEFORE UPDATE OR DELETE ON payslip FOR EACH ROW EXECUTE FUNCTION protect_issued_payslip();
COMMIT;
