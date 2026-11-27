# Translation Guide (`i18n/locales`)

This directory contains the language dictionaries for **Spanish (`es/`)** and **English (`en/`)** managed by `@nuxtjs/i18n`.

## Golden Rules for the Team

1. **Mandatory Symmetry:** Every key added in `es/<file>.json` must exist under the exact same path in `en/<file>.json`.
2. **Root Namespace per File:** To prevent key collisions when files are merged, wrap each JSON file's keys inside a root object matching the filename in `camelCase` (e.g., `"accessCodes": { ... }` in `access-codes.json`).
3. **Never Hardcode Copy in `.vue`:** Use `const { t } = useI18n()` for buttons, titles, labels, placeholders, and validation messages.
4. **Register in `nuxt.config.ts`:** If you create a new JSON file, add it to the `files` array for both locales (`es` and `en`) in `nuxt.config.ts`.

---

## File Map: What Goes Where?

| File                     | Content Scope                                                                                                                                                                                                                                            | Example Keys                                                                                    |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------- |
| **`common.json`**        | App-wide reusable copy: action buttons (`Save`, `Cancel`, `Filter`), empty states, HTTP/network errors, pagination, and generic `Toast` messages.                                                                                                        | `common.actions.save`, `common.pagination.showing`, `common.errors.unauthorized`                |
| **`enums.json`**         | Translations for **all Prisma Enums** and static constants (`app/constants/`): `Role`, `ReportType`, `ReportStatus`, `ImpactLevel`, `Priority`, `FaultType`, `ServiceType`, subcategories, and campuses (`sedes`).                                       | `enums.role.DEPARTMENT_HEAD`, `enums.reportStatus.PENDING_APPROVAL`, `enums.impact.HIGH`        |
| **`layout.json`**        | Navigation and shell UI copy: `AppNavbar` links per role, layout section headers, and `Footer` text.                                                                                                                                                     | `layout.nav.myReports`, `layout.nav.stats`, `layout.footer.credits`                             |
| **`auth.json`**          | Public authentication screens (`app/pages/auth/`): `login`, `register`, `register-with-code`, informational banners, and credential validation errors.                                                                                                   | `auth.login.title`, `auth.registerWithCode.codeHint`, `auth.validation.invalidEmail`            |
| **`reports.json`**       | Full report lifecycle (`app/components/reports/` and report routes): type selector, `FaultForm` and `ServiceForm`, `ReportCard`, `ReportDetail`, work logs (`WorkLog`), status history timeline, and export modal.                                       | `reports.typeSelector.faultTitle`, `reports.form.locationLabel`, `reports.detail.workLogs`      |
| **`notifications.json`** | Notification center (`NotificationsView`, `NotificationCard`), empty state, read/unread filters, and `PushNotificationToggle` labels.                                                                                                                    | `notifications.title`, `notifications.markAllRead`, `notifications.push.enable`                 |
| **`member.json`**        | Copy exclusive to the **Member** dashboard and profile (`app/pages/member/`): home headlines, personal KPI cards, and quick actions.                                                                                                                     | `member.dashboard.headline`, `member.stats.openReports`                                         |
| **`head.json`**          | Copy exclusive to the **Department Head** (`app/pages/head/`): fault approval inbox (`Queue`), `my-department` view, approve/reject modals, and SLA notices.                                                                                             | `head.queue.title`, `head.actions.approve`, `head.actions.rejectReason`                         |
| **`technician.json`**    | Copy exclusive to the **Technician** (`app/pages/technician/`): assigned task queue (`tasks/`), work history (`history.vue`), status updates (`IN_PROGRESS` / `RESOLVED`), and evidence upload prompts.                                                  | `technician.tasks.title`, `technician.actions.startWork`, `technician.actions.markResolved`     |
| **`manager.json`**       | Copy exclusive to the **Manager** (`app/pages/manager/`): global dashboard, technician & priority assignment, `stats/` views (`by-area`, `by-technician`, `resolution-time`), and SLA escalation alerts.                                                 | `manager.dashboard.escalatedBanner`, `manager.stats.avgResolution`, `manager.assign.selectTech` |
| **`departments.json`**   | Department CRUD and bulk import (`app/pages/manager/departments/` and `app/components/department/`): forms, table headers, edit modal, `requiresApproval` toggle, and CSV bulk import.                                                                   | `departments.title`, `departments.form.requiresApproval`, `departments.import.dropzone`         |
| **`access-codes.json`**  | Administrative access code generation and listing (`app/pages/manager/access-codes/`): creation by role (`DEPARTMENT_HEAD` / `TECHNICIAN`), usage limits, and expiration labels.                                                                         | `accessCodes.title`, `accessCodes.form.maxUses`, `accessCodes.status.expired`                   |
| **`users.json`**         | User directory and profile management (`app/pages/manager/users/`, `app/pages/head/users/`, `UserCard`, `UserDetail`, `HumationAvatar`, and `AvatarEditorModal`): profiles, technician specialties, role changes, and account deactivation (`isActive`). | `users.title`, `users.detail.specialties`, `users.avatar.customize`                             |

---

## Structure & Usage Example

### 1. In `i18n/locales/es/reports.json`

```json
{
	"reports": {
		"typeSelector": {
			"title": "¿Qué necesitas reportar?",
			"fault": "Falla de mantenimiento",
			"service": "Solicitud de servicio"
		}
	}
}
```

### 2. In `i18n/locales/en/reports.json`

```json
{
	"reports": {
		"typeSelector": {
			"title": "What do you need to report?",
			"fault": "Maintenance fault",
			"service": "Service request"
		}
	}
}
```

### 3. In a `.vue` Component

```vue
<script setup lang="ts">
	const { t } = useI18n();
</script>

<template>
	<h1>{{ t('reports.typeSelector.title') }}</h1>
	<!-- Translating a dynamic Prisma Enum: -->
	<span>{{ t(`enums.reportStatus.${report.status}`) }}</span>
</template>
```
