-- Find desk products for the homepage banner.
-- Written in a hurry. Count the warnings.
SELECT *
FROM products
WHERE UPPER(name) LIKE '%DESK%'
   OR category = 'Home Office'
LIMIT 5;
