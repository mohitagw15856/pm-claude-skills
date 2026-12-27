# Ask Simo: a Word add-in

One pane with one button. It reads the text of the open document and runs the same checks as the site: a contract's sums in digits against its capital-form numerals, or the arithmetic on an invoice, a payslip, a lease or a bill.

## Try it

Sideload `manifest.xml`: in Word on the web, Insert, Add-ins, Upload My Add-in. On the desktop, follow Microsoft's sideloading steps for your platform. The pane is served from the project's site, so there is nothing to host.

## Not done

- Nobody has loaded this in Word yet. The manifest follows the task pane format and the checks are the code the site runs, but the add-in itself is untested.
- The icon is the social picture, not a proper 32 pixel icon, and there is no ribbon button: it opens from the add-ins list.
- It is not in AppSource.
- The pane loads Microsoft's `office.js` from Microsoft, as every Office add-in must. The document's text goes no further than the pane.
