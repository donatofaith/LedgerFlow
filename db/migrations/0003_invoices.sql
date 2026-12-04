-- Stage 3: exact monetary values, tenant-scoped associations and independent numbering.
BEGIN;
CREATE TABLE IF NOT EXISTS document_sequence (
 business_id uuid NOT NULL, owner_id text NOT NULL, kind text NOT NULL CHECK(kind IN ('invoice','receipt','payslip')),
 prefix text NOT NULL CHECK(prefix ~ '^[A-Za-z0-9-]{1,20}$'), next_number bigint NOT NULL DEFAULT 1 CHECK(next_number>0),
 PRIMARY KEY(business_id,kind), FOREIGN KEY(business_id,owner_id) REFERENCES business(id,owner_id)
);
CREATE TABLE IF NOT EXISTS invoice (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL, owner_id text NOT NULL, customer_id uuid NOT NULL,
 number text, currency char(3) NOT NULL CHECK(currency ~ '^[A-Z]{3}$'), issue_date date NOT NULL, due_date date NOT NULL CHECK(due_date>=issue_date),
 state text NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','issued','cancelled')),
 items jsonb NOT NULL CHECK(jsonb_typeof(items)='array'), total_minor bigint NOT NULL CHECK(total_minor>=0),
 notes text NOT NULL DEFAULT '', terms text NOT NULL DEFAULT '', instructions text NOT NULL DEFAULT '',
 snapshot jsonb, issued_at timestamptz, cancelled_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(business_id,owner_id) REFERENCES business(id,owner_id), FOREIGN KEY(customer_id,business_id,owner_id) REFERENCES customer(id,business_id,owner_id),
 UNIQUE(id,business_id,owner_id), UNIQUE(business_id,number),
 CHECK((state='draft' AND number IS NULL AND snapshot IS NULL AND issued_at IS NULL) OR (state IN ('issued','cancelled') AND number IS NOT NULL AND snapshot IS NOT NULL AND issued_at IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS invoice_payment (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), invoice_id uuid NOT NULL, business_id uuid NOT NULL, owner_id text NOT NULL,
 amount_minor bigint NOT NULL CHECK(amount_minor>0), paid_on date NOT NULL,
 method text NOT NULL CHECK(method IN ('bank_transfer','cash','cheque','card','other')), reference text NOT NULL DEFAULT '', notes text NOT NULL DEFAULT '',
 request_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), reversed_at timestamptz, reversal_reason text,
 FOREIGN KEY(invoice_id,business_id,owner_id) REFERENCES invoice(id,business_id,owner_id),
 UNIQUE(business_id,request_id), UNIQUE(id,business_id,owner_id), CHECK((reversed_at IS NULL)=(reversal_reason IS NULL))
);
CREATE TABLE IF NOT EXISTS receipt (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), payment_id uuid NOT NULL, business_id uuid NOT NULL, owner_id text NOT NULL,
 number text NOT NULL, snapshot jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(payment_id,business_id,owner_id) REFERENCES invoice_payment(id,business_id,owner_id), UNIQUE(payment_id), UNIQUE(business_id,number)
);
CREATE INDEX IF NOT EXISTS invoice_business_idx ON invoice(business_id,owner_id,created_at DESC);
CREATE INDEX IF NOT EXISTS invoice_payment_invoice_idx ON invoice_payment(invoice_id,business_id,owner_id);
COMMIT;
