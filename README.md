# ClinBrief

<img width="200" height="200" alt="ClinBrief" src="https://github.com/user-attachments/assets/bbdfe518-1b56-4656-9e19-ed32daacb12a" />


[https://github.com/Lokesh-Ravindran/ClinBrief.git](https://lokesh-ravindran.github.io/ClinBrief/)

A demo patient intake form for an infectious disease clinic. **Use fictional details only.** Answers stay in the browser tab, nothing is sent to a clinic, and refreshing clears the form.

## What it does

- Patients fill in eight steps, review their answers and submit.
- Staff sign in to a front desk view or a physician view of that intake.
- After a form is submitted, the sign-in page also shows a demo-only bypass button. It opens the visitor's own intake, with tabs to switch between the two staff views.
- Text size, higher contrast, dark mode and one-topic-at-a-time options.

## Demo logins

| Username | Password | Opens |
| --- | --- | --- |
| `frontdesk` | `54321` | Front desk view |
| `physician` | `12345` | Physician view |

These are readable in `app.js`. They separate the two demo views and do not protect data. **Do not use this site with real patient information.** That would need server-side sign-in, secure storage and a privacy and legal review.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell |
| `data.js` | Questions, options and the sample case |
| `app.js` | Form, sign-in, staff views and export |
| `styles.css` | All styling |
| `theme.js` | Light and dark mode |
| `mark.svg` | Logo |
| `sample-referral.pdf` | Attachment in the sample case |

No build step or installation. Open `index.html`, or serve the folder with any static host such as GitHub Pages.

## Font

Supreme by Indian Type Foundry, loaded from [Fontshare](https://www.fontshare.com/fonts/supreme). Its licence does not allow the font files to be stored in a repository, so please do not add them here.
