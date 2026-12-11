GJIMT SkillX site + Student Registration / Admin / Instructor portal

PAGES
 index.html, modules.html  public site (top-right "Admin Login")
 register.html             student registration -> Google Sheet "Students"
 login.html                Admin / Instructor login + new instructor sign-up -> sheet "Instructors"
 admin.html                all student data, instructors (Activate/Deactivate), study material
 instructor.html           upload PPT/notes -> Google Drive folder, logged in sheet "Materials"

ONE-TIME SETUP (10 min)   [Sheet ID is already set inside Code.gs]
 1. Create a new Google Sheet (name it e.g. "SkillX Data").
 2. Extensions > Apps Script. Delete default code, paste apps-script/Code.gs, Save.
 3. Run function  setup  once (allow permissions). It creates the 3 tabs.
 4. Project Settings > Script properties: change ADMIN_USER and ADMIN_PASS (do this before going live).
 5. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the Web app URL.
 6. Open js/app.js and paste the URL in API_URL.
 7. Host the folder (or just open register.html in a browser to test).
 After editing Code.gs later: Deploy > Manage deployments > Edit > New version.
 Make sure the Google account that deploys can edit the Drive folder used in FOLDER_ID.
