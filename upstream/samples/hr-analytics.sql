-- Northfield Health: a made-up hospital's HR reporting.
-- This one has some serious problems on purpose. Run the health checks.

-- sources
hr.employees: employee_id, first_name, last_name, ssn, date_of_birth, home_address, personal_email, phone, hire_date, department_id, manager_id, terminated_at
hr.departments: department_id, department_name, cost_center
payroll.pay_stubs: stub_id, employee_id, pay_date, gross_pay, bank_account_number, tax_withheld
hr.reviews: review_id, employee_id, review_year, rating, reviewer_id

-- model: stg_employees
select
    employee_id,
    first_name || ' ' || last_name as employee_name,
    ssn,
    date_of_birth,
    personal_email,
    hire_date,
    department_id,
    manager_id,
    terminated_at
from hr.employees

-- model: stg_pay
select
    stub_id,
    employee_id,
    pay_date,
    gross_pay,
    tax_withheld
from payroll.pay_stubs

-- model: int_employee_pay
select
    employee_id,
    sum(gross_pay) as gross_pay_ytd,
    max(pay_date) as last_paid_on
from stg_pay
where pay_date >= '2025-01-01'
group by employee_id

-- model: dim_employees
select
    e.*,
    d.department_name,
    p.gross_pay_ytd
from stg_employees e
left join hr.departments d on d.department_id = e.department_id
left join int_employee_pay p on p.employee_id = e.employee_id

-- model: rpt_headcount_for_managers
-- shared in the managers' dashboard
select
    employee_name,
    department_name,
    ssn,
    date_of_birth,
    hire_date,
    gross_pay_ytd
from dim_employees
where terminated_at is null

-- model: rpt_reviews
select
    r.review_year,
    d.department_name,
    avg(r.rating) as avg_rating,
    count(*) as reviews
from hr.reviews r
join dim_employees d on d.employee_id = r.employee_id
group by 1, 2
