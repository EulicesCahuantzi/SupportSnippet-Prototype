SupportSnippet Prototype, Placeholder Prompting and Validation

This is a small standalone prototype that shows the placeholder prompting and validation feature from the SupportSnippet backlog.

What it does
-It finds placeholders in a macro template using the format {{placeholderKey}}.
-It creates prompt fields for each placeholder.
-It checks required fields before generating the final response.
-It simulates insertion by copying the generated response to the clipboard.

How to run it, no build tools needed
-Open index.html in a modern browser such as Chrome, Edge, or Firefox.
-Click Detect placeholders, it also runs automatically when the page loads.
-Fill in the placeholder fields, then click Generate response.
-Click Copy to clipboard to simulate inserting the response into a ticket editor.

How to run tests, optional
-You need Node.js installed.
-npm test

Files included
-index.html, the user interface
-styles.css, the styling
-core.js, the placeholder engine with pure functions
-app.js, the browser UI logic
-tests.js, the simple automated tests