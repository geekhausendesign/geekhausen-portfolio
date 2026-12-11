GEEKHAUSEN WEBSITE UPDATE — APPROVED SCRATCH CARD

Files:
- index.html
- styles.css
- script.js
- portrait.jpg

Upload all four files into the ROOT of your existing GitHub repository.
Cloudflare Pages should deploy automatically after you commit the changes.

IMPORTANT — CONTACT FORM EMAIL DELIVERY:
The contact form design and modal are integrated, but actual email delivery is not yet configured.
In script.js, find:
  const FORM_ENDPOINT = "";
Create a form endpoint (for example with Formspree), configure its recipient as geekhausendesign@gmail.com, and paste the endpoint URL there.
Until this is configured, the form will display a notice that it is not connected; it will NOT falsely tell visitors that a message was sent.

This package is based on the latest complete website source files available in the ChatGPT Library (saved 8 December 2026). If you have made additional edits directly in GitHub since that snapshot, those changes are not included.
