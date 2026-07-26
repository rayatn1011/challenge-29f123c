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
The logic-focused Challenge concerned with calculating non-stacking shopping-cart discounts.
_Avoid_: Shopping Cart Challenge
