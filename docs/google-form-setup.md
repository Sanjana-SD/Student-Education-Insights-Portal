# Google Form Setup — Student Education Insights

Follow these instructions to create the exact Google Form used as the data input source for this portal, link it to a Google Sheet, and integrate it with the database.

---

## Step 1: Create the Google Form

1. Go to [Google Forms](https://docs.google.com/forms/).
2. Create a new blank form titled **"Student Education Insights — Data Collection"**.
3. Create the following exact fields in this order (make sure fields marked with `*` are set to **Required**):

### Section 1: Personal Information
- **Student ID** (Short answer, Required)
  *Description: "Enter your unique college roll number (e.g. 21B81A0501)."*
- **Name** (Short answer, Required)
  *Description: "Enter your full name."*
- **Age** (Short answer, Required)
  *Validation: Response validation -> Number -> Between 15 and 40.*
- **Gender** (Multiple choice, Required)
  *Options: "Male", "Female", "Other", "Prefer not to say"*

### Section 2: College Information
- **State** (Multiple choice, Required)
  *Options: "Andhra Pradesh", "Tamil Nadu"*
- **College Name** (Short answer, Required)
  *Description: "Full official name of your college (e.g. JNTU Kakinada)."*
- **University** (Short answer, Required)
  *Description: "Affiliated University name (e.g. JNTUK)."*
- **Degree** (Multiple choice, Required)
  *Options: "B.Tech", "B.E", "B.Sc", "M.Tech", "MCA", "Other"*
- **Branch** (Short answer, Required)
  *Description: "Branch/Specialization (e.g. Computer Science, Electronics)."*
- **Year** (Multiple choice, Required)
  *Options: "1", "2", "3", "4", "5"*

### Section 3: Academic Information
- **10th Percentage** (Short answer, Required)
  *Validation: Response validation -> Number -> Between 0 and 100.*
- **12th Percentage** (Short answer, Required)
  *Validation: Response validation -> Number -> Between 0 and 100.*
- **CGPA** (Short answer, Required)
  *Validation: Response validation -> Number -> Between 0 and 10.*
- **Backlogs** (Short answer, Required)
  *Validation: Response validation -> Number -> Greater than or equal to 0.*
  *Description: "Enter 0 if none."*

### Section 4: Skills & Projects
- **Programming Languages** (Checkboxes)
  *Options: "Python", "Java", "C", "C++", "JavaScript", "SQL", "R", "Go"*
  *Include "Other" option.*
- **Technical Skills** (Paragraph/Short answer)
  *Description: "Enter comma-separated skills (e.g. React, Node.js, AWS, Docker)."*
- **Certifications** (Paragraph)
  *Description: "Enter comma-separated certifications (e.g. AWS Cloud Practitioner, CCNA). Leave blank if none."*
- **Internships** (Short answer, Required)
  *Validation: Response validation -> Number -> Greater than or equal to 0.*
  *Description: "Number of internships completed (default 0)."*
- **Projects** (Short answer, Required)
  *Validation: Response validation -> Number -> Greater than or equal to 0.*
  *Description: "Number of projects completed (default 0)."*

### Section 5: Career Goals
- **Interested Domain** (Short answer, Required)
  *Description: "e.g. Data Engineering, Web Development, Machine Learning"*
- **Preferred Job Location** (Short answer, Required)
  *Description: "e.g. Bengaluru, Hyderabad, Chennai"*
- **Higher Studies** (Multiple choice, Required)
  *Options: "Yes", "No", "Undecided"*

---

## Step 2: Link Form Responses to Google Sheet

1. Open your created Form, click the **"Responses"** tab on top.
2. Click **"Link to Sheets"** (the green Sheets icon).
3. Select **"Create a new spreadsheet"** and name it `student_responses`.
4. Submit a dummy test response in the Form to confirm a row is created in the Spreadsheet.

---

## Step 3: Integrate with Database Import Script

You have two methods to run the database import pipeline:

### Method A: Live Google Sheets API (Recommended for production)
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project.
3. Enable the **Google Sheets API**.
4. Go to IAM & Admin -> Service Accounts, create a new service account.
5. Generate a **JSON Key** for this service account and save it.
6. Share your `student_responses` spreadsheet with the Service Account email (give Viewer access).
7. Copy the Spreadsheet ID from the URL: `https://docs.google.com/spreadsheets/d/<SPREADSHEET_ID>/edit`
8. In the backend `.env` file, set:
   * `GOOGLE_SERVICE_ACCOUNT_JSON` = JSON key contents as a single line/string.
   * `GOOGLE_SPREADSHEET_ID` = Spreadsheet ID from the URL.
9. Run `npm run import` to sync responses.

### Method B: Manual CSV Sync (Fastest for testing)
1. Open the linked Google Sheet spreadsheet.
2. Click **File -> Download -> Comma Separated Values (.csv)**.
3. Name this file `student_responses.csv`.
4. Place it in `backend/scripts/data/student_responses.csv`.
5. Run `npm run import` to sync.
