-- Streamly: a made-up video subscription app.
-- Drop this file on Upstream to load the whole project.

-- sources
app.users: user_id, email, full_name, signup_ip, country, created_at, referral_code, marketing_opt_in
app.subscriptions: subscription_id, user_id, plan, status, started_at, cancelled_at, monthly_price
billing.invoices: invoice_id, subscription_id, card_last4, card_brand, amount_cents, paid_at, failed
app.watch_events: event_id, user_id, title_id, seconds_watched, device, ip_address, watched_at
app.titles: title_id, title, genre, release_year

-- model: stg_users
select
    user_id,
    lower(email) as email,
    full_name,
    country,
    created_at as signed_up_at,
    marketing_opt_in
from app.users

-- model: stg_subscriptions
select
    subscription_id,
    user_id,
    plan,
    status,
    started_at,
    cancelled_at,
    monthly_price
from app.subscriptions

-- model: stg_invoices
select
    invoice_id,
    subscription_id,
    card_brand,
    amount_cents / 100.0 as amount,
    paid_at,
    failed
from billing.invoices
where paid_at is not null

-- model: stg_watch_events
select
    event_id,
    user_id,
    title_id,
    seconds_watched / 60.0 as minutes_watched,
    device,
    sha2(ip_address) as ip_hash,
    watched_at
from app.watch_events

-- model: stg_titles
select title_id, title, genre, release_year from app.titles

-- model: int_user_revenue
select
    s.user_id,
    count(distinct s.subscription_id) as subscriptions,
    sum(i.amount) as lifetime_revenue,
    max(i.paid_at) as last_paid_at
from stg_subscriptions s
left join stg_invoices i on i.subscription_id = s.subscription_id
group by s.user_id

-- model: int_watch_time
select
    user_id,
    sum(minutes_watched) as minutes_watched,
    count(distinct title_id) as titles_watched,
    max(watched_at) as last_watched_at
from stg_watch_events
group by user_id

-- model: dim_users
select
    u.*,
    r.subscriptions,
    r.lifetime_revenue,
    w.minutes_watched,
    w.last_watched_at
from stg_users u
left join int_user_revenue r on r.user_id = u.user_id
left join int_watch_time w on w.user_id = u.user_id

-- model: mart_churn_risk
-- sent to the retention team's email tool every Monday
select
    user_id,
    email,
    full_name,
    lifetime_revenue,
    minutes_watched,
    case when last_watched_at < dateadd(day, -21, current_date) then 'high'
         when minutes_watched < 120 then 'medium'
         else 'low' end as churn_risk
from dim_users
where marketing_opt_in

-- model: mart_title_popularity
select
    t.title,
    t.genre,
    count(distinct e.user_id) as viewers,
    sum(e.minutes_watched) as minutes_watched
from stg_watch_events e
join stg_titles t on t.title_id = e.title_id
group by 1, 2
