# Lostly design system

## Colors

Use Indigo `#4F46E5` for primary actions, Indigo `#4338CA` for hover, and Indigo tint `#EEF2FF`. Use Slate `#F8FAFC` for page backgrounds, white for surfaces, Slate `#8794A2` for visible borders, `#0F172A` for primary text, and `#475569` for secondary text. Lost reports use Rose `#E11D48` with `#FFF1F2`; found reports use Emerald `#059669` with `#ECFDF5`. Amber `#D97706` indicates warnings, Red `#DC2626` indicates errors, and Emerald indicates success. Lost and Found always pair color with an icon and text.

## Type

Use Inter at 400, 500, 600, and 700 when available. The fallback is the system sans stack. The scale is 12, 14, 16, 18, 20, 24, 30, 36, and 48px. Body text is 16px with 1.6 line height; headings use 1.2 line height. Keep prose to 68ch and use tabular numbers for scores, counts, and dates.

## Shape and depth

Cards use 12px corners, a 1px Slate border, and a soft shadow. Use hover elevation only for linked cards. Buttons and fields use 8px corners. Badges use full rounding. Popovers, dropdowns, and dialogs use the elevated shadow. Use 4px and 8px spacing increments and public page widths from 1120 to 1200px.

## Components

The shared primitives in `src/components/ui` include Button, Input, Textarea, Select, Label, Badge, Card, Dialog, DropdownMenu, Tabs, Tooltip, Accordion, Popover, Checkbox, Skeleton, Table, Pagination, Avatar, and Toast. `src/components/layout` provides PageContainer and SectionHeader. `src/lib/utils.ts` provides `cn()`.

## Copy and accessibility

Use plain verbs, sentence case, and active voice. Keep action names consistent through the flow. Explain errors and how to fix them. Empty states invite a useful next action. Preserve privacy and trust text exactly. Use visible focus rings, keyboard-operable controls, reduced-motion support, and an icon plus text for Lost and Found status.
