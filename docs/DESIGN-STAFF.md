# Staff interface design

This guide applies only inside `.staff-theme`, which is rendered by the admin and moderator layouts.

## Tokens

| Use | Token | Value |
| --- | --- | --- |
| Page | `--staff-page` | `#F5F6FA` |
| Surface | `--staff-surface` | `#FFFFFF` |
| Border | `--staff-border` | `#E6E9F0` |
| Table header | `--staff-header` | `#F1F4F9` |
| Primary text | `--staff-text` | `#202224` |
| Secondary text | `--staff-muted` | `#555E6B` |
| Primary | `--staff-primary` | `#315FC4` |
| Primary hover | `--staff-primary-hover` | `#244B9F` |
| Primary tint | `--staff-primary-tint` | `#EAF0FF` |
| Purple, yellow, green, orange | `--staff-purple`, `--staff-yellow`, `--staff-green`, `--staff-orange` | `#655ED5`, `#755500`, `#187648`, `#A8441E` |
| Danger | `--staff-danger` | `#B42318` |

## Type and layout

Nunito Sans is loaded by each staff layout only, at weights 400, 600, 700 and 800. Use 28/36 bold page titles, 18px semibold card titles, 14px body and table text, 12–13px labels, and 28–32px tabular stat values. Use a 4/8px spacing scale and 24–32px page gutters.

The staff shell uses a 260px white sidebar, 44px navigation rows and a 72px top bar. Cards use a 14px radius and a soft shadow. Inputs and buttons use an 8px radius; status pills are fully rounded. Staff styles must stay under `.staff-theme`.

## Components

Staff-only components include StaffShell, StaffDashboard, DataTable, StatusBadge, ConfirmDialog, EmptyState, StaffStates, and the staff page components. Shared public UI primitives are not restyled here.

## Contrast

The palette keeps muted text at `#555E6B` for contrast over white and `#F5F6FA`. Status colors are dark foregrounds paired with light tints. The primary blue is darkened to `#315FC4` for readable text on white. Borders are decorative and are not used as the only indicator of state.
