// Tables that both reports use
export const RULES = [
  ["The server sets every price and total. Prices sent by the browser are ignored.", "orders.test.js, attack 6"],
  ["An order never takes more than the stock, even when orders arrive together.", "orders.test.js: 10 orders for 3 items"],
  ["Orders move in one direction: processing, shipped, delivered.", "orders.test.js"],
  ["Only an admin cancels, and only before shipping. The stock then returns exactly once.", "orders.test.js: 5 cancellations at once"],
  ["A customer writes one review per product. Reviews from buyers are marked as verified.", "catalog.test.js"],
  ["Only the author edits a review. The author or an admin deletes it.", "catalog.test.js"],
  ["A user with an open order can't be deleted.", "accounts.test.js"],
  ["Admins can't change their own role or delete themselves, so the shop never loses its last admin that way.", "accounts.test.js"],
  ["A new password ends every older session.", "accounts.test.js"],
  ["A stock change is refused when a customer has bought the product in the meantime.", "catalog.test.js"],
];

export const DEFECTS = [
  ["Sign-in accepted a database command (<code>{\"$gt\": \"\"}</code>) in place of an email", "Code review", "Requests holding <code>$</code> keys are refused; sign-in only reads text", "accounts.test.js, attack 1"],
  ["Editing a product accepted any field, even its rating", "Code review", "Only listed fields are read", "catalog.test.js"],
  ["Server errors sent internal messages and code locations to visitors", "Code review", "A general message goes out, the details go to the log", "middleware.test.js"],
  ["Any website could read the API's answers, and passwords could be guessed without limit", "Code review", "Only the shop's address is allowed; 10 refused sign-ins per minute", "security.test.js, sign-in-limit.test.js"],
  ["A changed password left older sessions open", "Code review", "Tokens carry a version that changes with the password", "accounts.test.js"],
  ["A product could have a negative price or stock", "Unit test", "Limits in the data model", "models.test.js, catalog.test.js"],
  ["The spoken name of two buttons didn't contain their visible text, so voice control missed them", "Accessibility test", "Spoken names now start with the visible text", "accessibility.spec.js"],
  ["With the database down, every visitor waited 5 seconds for an error", "Outage test", "The API answers 503 at once", "outage.txt, security.test.js"],
  ["With the API down, the site kept visitors waiting for more than 15 seconds", "Outage test", "nginx gives up after 2 seconds per try and answers clearly", "outage.txt"],
];
