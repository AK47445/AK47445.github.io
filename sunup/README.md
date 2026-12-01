# Sunup: landing page + waitlist

Live at **https://ayank.org/sunup/**

Until the Google Sheet below is connected, the waitlist form opens an email to
wakeupwithsunup@gmail.com with the person's details filled in.

Create the Google Sheet while signed in to wakeupwithsunup@gmail.com.

## Send waitlist sign-ups to a Google Sheet (about 5 minutes, free)

1. Create a new Google Sheet called **Sunup waitlist**. In row 1, add these headers:
   `Timestamp | Email | Role | Plan | Source`
2. In the sheet, open **Extensions → Apps Script**. Delete what's there and paste in
   the contents of `waitlist-apps-script.gs` from this folder. Click **Save**.
3. Click **Deploy → New deployment**. Choose the type **Web app**, then set:
   - Execute as: **Me**
   - Who has access: **Anyone**

   Click **Deploy** and approve the permissions when Google asks.
4. Copy the **Web app URL**. It ends in `/exec`.
5. In `sunup/index.html`, find this line:
   `const WAITLIST_URL = "";`
   Paste the URL between the quotes, then commit and push.

New sign-ups will now appear as rows in the sheet.
