Risk Management Module — UI Unification & Translation Prompt
Context
I'm working on a Next.js 15 app using MUI v6, TypeScript, and a custom i18n system (DictionaryContext + useRiskTranslations hook). The project uses
en.json
and
ar.json
for translations, accessed via t?.namespace?.key pattern with optional chaining.

The Risk Management module lives at src/views/smss/module6/. We already redesigned the Add Risk modal (AddRiskModal.tsx) and its wizard steps. I need you to replicate the same design system and translation pattern across all other forms and modals in this module.

Design System — Rules to Follow Everywhere
Borders & Shape
All inputs, selects, autocompletes, cards, boxes, modal containers: borderRadius: '14px'
Buttons only: borderRadius: '6px'
No exceptions
Field Styles (apply to every TextField, Select, Autocomplete)
const fieldSx = {
'& .MuiOutlinedInput-root': {
borderRadius: '14px',
transition: 'box-shadow 0.2s, border-color 0.2s',
'& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
'&:hover fieldset': { borderColor: 'primary.light' },
'&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
'&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
},
'& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
'& .MuiInputLabel-root': { fontSize: '1rem' },
'& .MuiOutlinedInput-input': { fontSize: '1rem' }
}
Section Headers (use this exact component pattern inside every form)
const SectionHeader = ({ icon, color, title, subtitle }: { icon: string; color: string; title: string; subtitle: string }) => (
<Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3, pb: 2, borderBottom: '1.5px solid', borderColor: 'divider' }}>
<Box sx={{
      width: 48, height: 48, borderRadius: '14px',
      background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
    }}>
<i className={icon} style={{ fontSize: 22, color: 'white' }} />
</Box>
<Box>
<Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>{title}</Typography>
<Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>{subtitle}</Typography>
</Box>
</Box>
)
Typography Scale
Section header title: variant='h6', fontWeight={700}
Section header subtitle: variant='body2'
Field option labels in dropdowns: variant='body1'
Field option secondary text: variant='body2', color='text.secondary'
Field option tertiary/caption: variant='caption', color='text.disabled'
Modal Container
sx={{
  borderRadius: '14px',
  boxShadow: theme => theme.palette.mode === 'dark'
    ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
    : '0 24px 64px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.04)',
  overflow: 'hidden'
}}
Modal Header (replicate ModalHeader.tsx pattern)
Gradient left accent bar (4px, ::before pseudo)
Gradient background tint (dark/light adaptive)
44×44 square icon badge (borderRadius: '14px', gradient fill)
Gradient text title using WebkitBackgroundClip: 'text'
Close button: borderRadius: '14px', 90° rotation on hover + red tint
Buttons
Primary action: gradient fill + glow shadow, borderRadius: '6px'
Secondary/cancel: outlined, borderRadius: '6px'
Loading state: CircularProgress size 16 as startIcon
textTransform: 'none', fontWeight: 600 or 700
Cards / Selection Cards
borderRadius: '14px', border: '2px solid', borderColor: 'divider'
Selected state: color tint background + glow boxShadow
Equal height cards: Grid with alignItems='stretch', card box with width: '100%'
Hover: translateY(-2px) + color shadow
Toggle Button Groups
sx={{
  bgcolor: 'action.hover', borderRadius: '14px', p: 0.5, gap: 0.5,
  '& .MuiToggleButton-root': {
    border: 'none', borderRadius: '10px !important',
    textTransform: 'none', fontWeight: 600, fontSize: '0.95rem',
    '&.Mui-selected': { bgcolor: 'background.paper', color: 'primary.main', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }
  }
}}
Translation Rules
How it works
Hook: const t = useRiskTranslations() from @/hooks/useRiskTranslations
Access: t?.form?.basicInfo?.myKey ?? 'Fallback English'
Files:
en.json
and
ar.json
under the risk.form namespace
Type:
useRiskTranslations.ts
— add new keys as Record<string, string> or typed fields
Rules
Every hardcoded string visible to the user MUST use a translation key
Always add the key to BOTH en.json and ar.json
Always add the key to the RiskDict type in useRiskTranslations.ts
Use ?? 'fallback' for safety
Namespace new form sections under form.locationInfo, form.basicInfo, form.type, etc.
Already translated namespaces (do not duplicate)
form.type: selectTitle, selectHint, chemical, chemicalDesc, chemicalFeature1-4, other, otherDesc, otherFeature1-4
form.basicInfo: all field labels, section headers (sectionRiskIdentityTitle/Subtitle, sectionHazardTitle/Subtitle, sectionOwnershipTitle/Subtitle), responsibleParty fields
form.locationInfo: sectionLocationTitle/Subtitle, sectionExposureTitle/Subtitle, exposureMechanismEn/Ar
form.steps, form.addTitle, form.editTitle, form.addDescription, form.editDescription
common: cancel, back, next, save, add, update, close, loading, saving
Architecture Rules (MUST follow)
URL is the only source of truth for page, pageSize, filters, search, sorting
Use parsePage(), parsePageSize(), toUiPage(), toUrlPage() from
pagination.ts
— never inline math
SSR queries: use serverFetch with next: { tags: [CACHE_TAGS.xxx] } from src/server/queries/
Mutations: Server Actions only ('use server'), revalidateTag(tag) single argument, in src/server/actions/
No axios in UI components for mutations
DTO separation: RiskListItemDTO for tables, RiskDataType for forms/detail
Files Already Done (reference for style)
File What it demonstrates
ModalHeader.tsx
Modal header pattern
ModalFooter.tsx
Footer with step dots, gradient submit button
RiskTypeSelector.tsx
Equal-height selection cards, translated feature chips
BasicInfoForm.tsx
SectionHeader, fieldSx, ToggleButtonGroup, Autocomplete with rich options
LocationInfoForm.tsx
Two-section form with translated headers
AddRiskModal.tsx
Full wizard modal wiring
en.json

- ar.json Translation structure under risk.form
  Task
  Apply the exact same design system and translation pattern to all remaining forms and modals in src/views/smss/module6/, specifically:

Read each target component first before editing
Apply fieldSx to all inputs
Replace any modal header with the ModalHeader pattern (or inline equivalent)
Add SectionHeader components to group related fields
Replace all hardcoded strings with t?.form?.xxx?.key ?? 'fallback'
Add all new keys to both en.json, ar.json, and the RiskDict type
Ensure borderRadius: '14px' on all bordered elements, '6px' on buttons
Run getDiagnostics after every file edit to confirm no errors
Start by listing all components in src/views/smss/module6/ that still need updating, then work through them one by one.

You can paste this as-is. It captures the full design system, translation setup, architecture constraints, and gives the AI a clear starting point by referencing the already-done files as style anchors.
