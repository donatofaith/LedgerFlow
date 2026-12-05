BEGIN;
CREATE TABLE subscription_plan (
 code text PRIMARY KEY CHECK(code IN ('free','professional','business','enterprise')),
 name text NOT NULL,
 monthly_invoice_limit integer CHECK(monthly_invoice_limit>=0),
 monthly_payslip_limit integer CHECK(monthly_payslip_limit>=0),
 business_limit integer CHECK(business_limit>=0),
 stripe_price_id text UNIQUE,
 enabled boolean NOT NULL DEFAULT false
);
INSERT INTO subscription_plan(code,name,enabled) VALUES ('free','Free',true),('professional','Professional',false),('business','Business',false),('enterprise','Enterprise',false);
CREATE TABLE account_subscription (
 owner_id text PRIMARY KEY REFERENCES "user"(id),
 plan_code text NOT NULL REFERENCES subscription_plan(code),
 status text NOT NULL CHECK(status IN ('active','trialing','past_due','cancelled','incomplete','unpaid')),
 stripe_customer_id text UNIQUE,
 stripe_subscription_id text UNIQUE,
 period_end timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE subscription_usage (
 owner_id text NOT NULL REFERENCES "user"(id),
 month date NOT NULL,
 kind text NOT NULL CHECK(kind IN ('invoice','payslip')),
 used bigint NOT NULL DEFAULT 0 CHECK(used>=0),
 PRIMARY KEY(owner_id,month,kind)
);
INSERT INTO subscription_usage(owner_id,month,kind,used)
SELECT owner_id,date_trunc('month',issued_at AT TIME ZONE 'UTC')::date,'invoice',count(*) FROM invoice WHERE issued_at IS NOT NULL GROUP BY 1,2
UNION ALL
SELECT owner_id,date_trunc('month',issued_at AT TIME ZONE 'UTC')::date,'payslip',count(*) FROM payslip WHERE issued_at IS NOT NULL GROUP BY 1,2;
COMMIT;
