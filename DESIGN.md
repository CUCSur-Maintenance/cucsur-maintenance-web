---
name: Neo-Brutalist Dashboard
colors:
    primary: 'var(--color-blue-500)'
    secondary: '#ff9f1c'
    danger: '#ff6b6b'
    brutalist-green: 'var(--color-emerald-400)'
    brutalist-yellow: '#ffde59'
    brutalist-purple: '#545aff'
    brutalist-cyan: '#00e0c6'
    brutalist-orange: '#ff9f1c'
    brutalist-pink: '#ff6b9d'
    background: '#ffffff'
    background-secondary: '#f4f4f5'
    background-focused: '#eff6ff'
    headers: '#ffffff'
    foreground: '#000000'
    muted-foreground: '#52525b'
    muted-border: '#a1a1aa'
    shadow: '#27272a'
    dot: 'rgba(0, 0, 0, 0.3)'
typography:
    display-h1:
        fontFamily: Poppins
        fontSize: 1.5rem
        fontWeight: '700'
        lineHeight: 1.375
    display-h2:
        fontFamily: Poppins
        fontSize: 1.25rem
        fontWeight: '700'
        lineHeight: 1.375
    display-h3:
        fontFamily: Poppins
        fontSize: 1.125rem
        fontWeight: '700'
        lineHeight: 1.375
    body:
        fontFamily: Inter
        fontSize: 1rem
        fontWeight: '400'
    body-semibold:
        fontFamily: Inter
        fontSize: 1rem
        fontWeight: '600'
    label:
        fontFamily: Inter
        fontSize: 0.875rem
        fontWeight: '500'
    caption:
        fontFamily: Inter
        fontSize: 0.75rem
        fontWeight: '400'
rounded:
    xl: 0.75rem
    '3xl': 1.5rem
spacing:
    sm: 0.25rem
    md: 0.5rem
    lg: 0.75rem
    xl: 1rem
    '2xl': 1.5rem
    dot-matrix: 20px
components:
    button-primary:
        backgroundColor: '{colors.primary}'
        textColor: '#ffffff'
        typography: '{typography.body-semibold}'
        rounded: '{rounded.xl}'
        border: '2px solid {colors.foreground}'
        boxShadow: '4px 4px 0px 0px {colors.shadow}'
    button-secondary:
        backgroundColor: '{colors.secondary}'
        textColor: '#ffffff'
        typography: '{typography.body-semibold}'
        rounded: '{rounded.xl}'
        border: '2px solid {colors.foreground}'
        boxShadow: '4px 4px 0px 0px {colors.shadow}'
    input-box:
        backgroundColor: '{colors.background}'
        textColor: '{colors.foreground}'
        typography: '{typography.body}'
        rounded: '{rounded.xl}'
        border: '2px solid {colors.foreground}'
        boxShadow: '2px 2px 0 0 {colors.shadow}'
    box:
        backgroundColor: '{colors.primary}'
        textColor: '#ffffff'
        rounded: '{rounded.xl}'
        border: '2px solid {colors.foreground}'
        boxShadow: '2px 2px 0 0 {colors.shadow}'
    pill:
        backgroundColor: '{colors.background}'
        textColor: '{colors.foreground}'
        typography: '{typography.caption}'
        rounded: '{rounded.3xl}'
        border: '2px solid {colors.foreground}'
        boxShadow: '2px 2px 0 0 {colors.shadow}'
    table-wrapper:
        backgroundColor: '{colors.background}'
        rounded: '{rounded.xl}'
        border: '2px solid {colors.foreground}'
        boxShadow: '2px 2px 0 0 {colors.shadow}'
---

## Brand & Style

The design system employs a **Neo-Brutalist** aesthetic, characterized by stark contrasts, bold typography, and playful, vibrant colors. It avoids subtle gradients and soft drop-shadows in favor of harsh, solid borders and blocky shadows that simulate physical, tactile elements. The interface feels highly interactive and unapologetically digital.

A signature element of the look & feel is the **Dot Matrix Background**, which sits behind the primary views, providing a technical, blueprint-like foundation that contrasts with the chunky UI components resting above it.

## Colors

The color palette pairs vibrant, highly saturated accent colors with a stark, high-contrast monochrome foundation.

- **Foundation:** Pure whites and deep blacks form the base of the interface in light mode, ensuring high legibility and defining the stark boundaries of components.
- **Accents:** A set of vibrant "Brutalist" colors (Yellow, Green, Cyan, Pink, Orange, Purple) are used for backgrounds, badges, and accents. These colors pop dramatically against the monochrome foundation.
- **Dark Mode Compatibility:** The color tokens gracefully map to deeper zincs and charcoals to reduce eye strain in darker environments while preserving the sharp visual boundaries characteristic of the style.

## Typography

The system uses a dual-font approach to balance personality with readability.

- **Headings (Poppins):** Used for all major headings and display text. Its geometric, slightly rounded character adds a touch of friendliness to the otherwise rigid neo-brutalist structure.
- **Body & UI (Inter):** Used for all body text, labels, and inputs. Inter provides maximum legibility and a neutral, utilitarian feel that grounds the interface.
- **Hierarchy:** Strong contrast in font weights (Bold for headings, Regular/Medium for body) reinforces the visual hierarchy.

## Layout & Spacing

Components are chunky and substantial. The design favors clear, boxed-in regions over open, airy spaces.

- **Borders:** Almost all interactive and container elements feature a thick (`2px`), solid border in the foreground color (black in light mode, white in dark mode).
- **Rounding:** Despite the brutalist foundation, elements use a generous border-radius (`rounded-xl` or `12px`) to keep the interface approachable and tactile, preventing it from feeling overly aggressive.

## Elevation & Depth

Elevation is achieved through hard, solid drop-shadows rather than subtle blurs.

- **Solid Shadows:** Elements are lifted off the background using solid block shadows (e.g., `2px 2px 0 0` or `4px 4px 0 0` in the foreground color). This creates a distinct, 3D "sticker" or "button" effect.
- **Tactile Interaction:** When an element like a button or card is clicked (`active` state), it physically translates down and to the right (`translate-x-0.5 translate-y-0.5`), and the shadow disappears. This mimics the physical depression of a mechanical button, providing deeply satisfying tactile feedback.

## Shapes & Components

- **Buttons:** Chunky, colorful, and heavily bordered. Primary actions use vibrant colors, while secondary elements might rely on the background color. They all share the signature solid shadow and press-down interaction.
- **Inputs & Forms:** Form fields are clearly defined boxes with thick borders and solid shadows. When focused, the background color shifts slightly (`background-focused`) to provide clear visual feedback without relying on glowing outlines.
- **Pills:** Used for status indicators and small toggles, utilizing a fully rounded (`rounded-3xl`) shape to contrast with the more rectangular cards and inputs.
