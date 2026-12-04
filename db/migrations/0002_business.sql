CREATE TABLE IF NOT EXISTS business (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 owner_id text NOT NULL REFERENCES "user"(id),
 name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 200),
 email text, phone text, website text, address text, city text, state text, country text NOT NULL,
 registration_id text, tax_id text, logo_key text,
 currency char(3) NOT NULL CHECK(currency ~ '^[A-Z]{3}$'),
 locale text NOT NULL DEFAULT 'en', timezone text NOT NULL DEFAULT 'UTC',
 date_format text NOT NULL DEFAULT 'YYYY-MM-DD', number_format text NOT NULL DEFAULT 'locale',
 brand_primary text NOT NULL DEFAULT '#087F6B', brand_secondary text NOT NULL DEFAULT '#2061C8',
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(id,owner_id)
);
CREATE INDEX IF NOT EXISTS business_owner_idx ON business(owner_id);
CREATE TABLE IF NOT EXISTS customer (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL, owner_id text NOT NULL,
 name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 200), contact_name text, email text, phone text,
 address text, city text, state text, country text, registration_id text, tax_id text, notes text,
 archived_at timestamptz, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 FOREIGN KEY(business_id,owner_id) REFERENCES business(id,owner_id), UNIQUE(id,business_id,owner_id)
);
CREATE INDEX IF NOT EXISTS customer_business_idx ON customer(business_id,owner_id);
CREATE TABLE IF NOT EXISTS business_payment_account (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), business_id uuid NOT NULL, owner_id text NOT NULL,
 label text NOT NULL, bank_name text NOT NULL, account_holder text NOT NULL, account_number text NOT NULL,
 routing_details text, currency char(3) NOT NULL CHECK(currency ~ '^[A-Z]{3}$'), archived_at timestamptz,
 FOREIGN KEY(business_id,owner_id) REFERENCES business(id,owner_id)
);
CREATE INDEX IF NOT EXISTS payment_account_business_idx ON business_payment_account(business_id,owner_id);