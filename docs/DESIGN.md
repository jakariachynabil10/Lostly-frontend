# Lostly design system

## Color tokens

Harbor `#10243A` is the main text and dark surface color. Tide `#1B6B73` is for primary actions, links, and focus. Tag yellow `#F2C230` is reserved for the match tag and key highlights, with dark text. Mist `#F4F7F8` is the page background; Surface `#FFFFFF` is for object surfaces; Hairline `#D9E2E7` is for borders; Slate `#4A5B6B` is secondary text; Moss `#1F7A4D` is success and approval; Alert `#B42318` is for errors and destructive actions.

White on Harbor is 15.2:1; white on Tide is 6.2:1; Harbor on Tag is 10.4:1; Harbor on Mist is 14.4:1; Harbor on Surface is 15.2:1; Slate on Mist is 6.3:1; Slate on Surface is 7.2:1; Moss on Surface is 5.4:1; Alert on Surface is 6.6:1. All exceed 4.5:1. Hairline against Surface is about 1.3:1, so use it for separation rather than conveying state. Use Tide for accessible focus outlines.

## Type

Schibsted Grotesk, weights 600 and 700, is the heading role; Public Sans, weights 400 and 600, is the body role. Google Fonts could not be fetched in the build environment, so the app uses Arial and Helvetica system stacks for those roles. The type scale is 14, 16, 20, 25, 31, 39, and 49px. Body line height is 1.6; headings use 1.15–1.25. Keep prose to 68ch and use tabular numbers for scores, counts, and dates.

## Shape and depth

Buttons and inputs use 8px corners, panels 12px, and tables 6px. Avoid default shadows. Reserve a soft elevation for popovers, dropdowns, and dialogs. Use spacing and hairlines to group content; use bordered surfaces for reports, claims, forms, and tables.

## Claim tag

Use one reusable horizontal tag with the lost report and found report on opposite sides, a dotted perforation, and a yellow score stub. The score and the word “match” remain legible and use tabular numbers. Matching factors appear below as a plain checklist, retaining API names and scores.

## Copy

Use plain verbs, sentence case, and active voice. Keep action names consistent through the flow. Explain errors and how to fix them. Empty states invite a useful next action. Preserve legally sensitive and privacy wording exactly.
