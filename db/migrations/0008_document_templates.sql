ALTER TABLE business ADD COLUMN document_template text NOT NULL DEFAULT 'classic' CHECK(document_template IN ('classic','editorial'));
