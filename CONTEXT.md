# Challenge Submission

This context describes the concepts used by the submission identified as Challenge 29f123c.

## Language

**Challenge**:
One independently scoped deliverable included in the submission.
_Avoid_: Question, Problem, Exercise

**Challenge Overview**:
The submission-level index from which a reviewer can enter any included Challenge.
_Avoid_: Challenge Switcher, Current Challenge

**Product Management Challenge**:
The UI-focused Challenge concerned with managing a product catalog.
_Avoid_: Admin Challenge

**Product**:
A catalog item managed through the Product Management Challenge. Each Product belongs to exactly one Category.
_Avoid_: Item, Listing

**Category**:
A read-only classification assigned to a Product.
_Avoid_: Product Type, Tag

**Product Status**:
Whether a Product is active or inactive in the catalog. It is independent of the Product's Stock Status.
_Avoid_: Stock Status, Inventory Status

**Original Price**:
An optional reference price shown against a Product's current selling price. When present, it is higher than the current selling price.
_Avoid_: Compare-at Price, List Price, MSRP

**Stock Status**:
A Product's inventory classification: Out of Stock when no units remain, Low Stock when the remaining units are at or below its low-stock threshold, and In Stock when the remaining units exceed that threshold.
_Avoid_: Product Status, Listing Status

**Cart Discount Challenge**:
The logic-focused Challenge concerned with calculating non-stacking shopping-cart discounts. Its optional review surface demonstrates predefined calculations and their breakdowns; it is not a shopping or checkout workflow.
_Avoid_: Shopping Cart Challenge

**Discount Product**:
A Product definition used only by the Cart Discount Challenge, consisting of an identifier, name, Money price, and Discount Category. It is not the Product managed by the Product Management Challenge.
_Avoid_: Product Management Product

**Discount Category**:
One of the Cart Discount classifications `electronics`, `clothing`, or `books`. Each classification owns its category-discount threshold and rate.
_Avoid_: Product Management Category

**Cart Item**:
One reference to a Discount Product together with a positive integer quantity. A Cart contains at most one Cart Item for each Discount Product.
_Avoid_: Order Line, Checkout Item

**Best Discount**:
The eligible discount that produces the lowest final subtotal for one Cart Item. Declared discount priority only breaks ties between equally beneficial discounts.
_Avoid_: Highest-Priority Discount, Stacked Discount

**Category Quantity**:
The sum of quantities across all Cart Items whose Discount Products belong to one Discount Category. Meeting a category threshold makes every Cart Item in that Discount Category eligible for its category discount.
_Avoid_: Distinct Product Count, Per-Item Quantity

**Original Total**:
The sum of all Cart Items before any discount. It is the sole amount used to determine full-amount discount eligibility.
_Avoid_: Discounted Total, Running Total

**Applied Discount**:
The order-level summary of discount types actually selected as Best Discounts. Items with no discount do not make the summary mixed; mixed means both full-amount and category discounts were selected.
_Avoid_: Eligible Discount, Discount Candidate

**Discount Detail**:
The calculation outcome for exactly one Cart Item. Discount Details preserve Cart Item input order so each result remains directly traceable to its input.
_Avoid_: Sorted Discount List

**Unit Price Allocation**:
A partition of one Cart Item's quantity whose units share the same final unit Money. A discount outcome may contain multiple allocations without inventing one blended unit price.
_Avoid_: Average Discount Rate, Blended Unit Price

**Calculation Outcome**:
Either one complete Cart Discount calculation or one validation failure. A failed calculation never contains partial totals or discount details.
_Avoid_: Partial Result, Thrown Validation Error

**Calculation Scenario**:
A predefined Product catalog and Cart used to demonstrate one Calculation Outcome. Each scenario has a stable URL identity, and scenario one is the default.
_Avoid_: Editable Cart, Checkout Session

**Empty Cart**:
A valid Cart containing no Cart Items. Its calculation has zero totals, no Applied Discount, and no discount details.
_Avoid_: Invalid Cart

**Invalid Cart**:
A Cart containing duplicate Product references, an unknown Product reference, or a quantity that is not a positive integer. Its calculation fails as a whole; invalid items are never merged or silently skipped.
_Avoid_: Partial Calculation

**Invalid Product Catalog**:
A Discount Product catalog containing duplicate identifiers or a price that is not a non-negative whole-dollar Money amount. Its calculation fails because every Cart Item must resolve to exactly one valid Discount Product.
_Avoid_: First-Match Catalog, Last-Match Catalog

**Money**:
A non-negative monetary amount denominated in whole New Taiwan dollars. A fractional discounted unit amount is rounded to the nearest whole dollar, with halves rounded upward, before quantities form a subtotal.
_Avoid_: Decimal Currency, Cents
