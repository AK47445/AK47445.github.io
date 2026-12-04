-- Give customers with no region a default one.
-- Looks harmless, but this UPDATE never changes a single row. Why?
UPDATE customers
SET region = 'Unknown'
WHERE region = NULL;
