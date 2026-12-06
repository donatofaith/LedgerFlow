BEGIN;
CREATE TABLE billing_checkout (
 reference uuid PRIMARY KEY,
 owner_id text NOT NULL REFERENCES "user"(id),
 plan_code text NOT NULL REFERENCES subscription_plan(code),
 currency text NOT NULL CHECK(currency IN ('NGN','USD')),
 amount_minor bigint NOT NULL CHECK(amount_minor>0 AND amount_minor<=1000000000000),
 mode text NOT NULL CHECK(mode IN ('test','live')),
 customer_email text NOT NULL,
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','paid','test_paid','review')),
 provider_transaction_id text UNIQUE,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '30 minutes',
 verified_at timestamptz,
 CHECK((state='pending')=(provider_transaction_id IS NULL))
);
CREATE INDEX billing_checkout_owner_idx ON billing_checkout(owner_id,created_at DESC);
COMMIT;
