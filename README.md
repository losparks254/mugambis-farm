# Mugambi's Farm — Front-end Preview

A responsive, vanilla HTML/CSS/JavaScript front-end for Mugambi's Farm Management and Financial Intelligence System.

## Run it

1. Extract the project folder.
2. Open `index.html` in a modern browser, or use VS Code Live Server.
3. The splash screen auto-opens the workspace after 10 seconds. Use **Enter workspace** to skip the intro during development.
4. Complete the guided tour or skip it.
5. Start with the farm location, then enter crops, livestock groups and real financial/production records.

The interface intentionally starts with **no sample branches, sites, plots, crops, animals, expenses, sales or chart values**. All visible financial totals are calculated from records entered in the browser preview.

## What works in this preview

- Responsive jungle-green and white interface, plus dark mode.
- Expandable navigation drawer and page navigation.
- Ten-second splash screen and first-run guided orientation.
- Navigation help panel with searchable tasks and quick links.
- In-app notifications and toast messages; it does not call the browser notification API.
- Blank-by-default records for locations, crops, livestock groups, stock, expenses, production/harvest, sales and work activity.
- Local record saving with `localStorage` for demonstration purposes.
- Automatic sale value calculation from weight × price per kilogram.
- Weight conversion between kg and tonnes; values are stored in kg.
- Inventory movements, low-stock alerts and outstanding-sale reminders.
- Revenue/expense graphs, category spending analysis and enterprise comparisons.
- CSV exports and browser print / Save as PDF.
- A destructive reset that requires the user to type `RESET`, clears the app's local data and preferences, and returns to the first-run state.

## Current storage and security

The current app signs in with Supabase Auth and reads/writes the `farm_workspaces` table. It also keeps a per-user `localStorage` cache for responsiveness; that cache is removed on sign-out, but browser storage is not encrypted and is accessible to anyone who can use the signed-in browser profile. Use HTTPS and do not treat this cache as a secure backup.

The Supabase publishable key in `supabase-client.js` is intentionally public. Never put a Supabase `service_role` key, database password, or other privileged secret in browser code.

### Required Supabase row-level security

The browser is untrusted. Enable RLS on `public.farm_workspaces`, grant access only to authenticated users, and ensure every operation is restricted to the signed-in user's `user_id`. The table needs a unique constraint on `user_id` for the workspace upsert. For example:

```sql
alter table public.farm_workspaces enable row level security;
revoke all on public.farm_workspaces from anon;
grant select, insert, update, delete on public.farm_workspaces to authenticated;

drop policy if exists "workspace owner only" on public.farm_workspaces;
create policy "workspace owner only"
  on public.farm_workspaces
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
```

Review the table's existing grants and policies before relying on this example. PostgreSQL policies are permissive by default and combine with OR, so remove any broader policy that grants access to other users or to `anon`. Never use a service-role key in the app.

Before production, also configure HTTPS and security response headers at the hosting provider, enable suitable Supabase Auth protections (including MFA where available), and verify the actual database policies and Auth settings in the Supabase project. Those hosted settings are not present in this repository, so the repository alone cannot establish that production data is protected.

## Suggested backend contract

The UI checks for the following optional adapter on `window`:

```js
window.MugambiBackend = {
  ready: true,
  loadWorkspace: async () => {
    // Return the authenticated owner's workspace data.
  },
  saveRecord: async (collectionName, record) => {
    // Validate and save/upsert the record under the authenticated owner's workspace.
  },
  deleteRecord: async (collectionName, recordId) => {
    // Delete one authenticated owner's record and preserve linked records appropriately.
  },
  deleteAllWorkspaceData: async () => {
    // Delete all data for the authenticated owner, server-side and securely.
  }
};
```

`backend-adapter.js` connects the front end to the configured Supabase project. The app attempts to load the authenticated user's workspace after sign-in.

### Suggested logical collections

- `farmLocations`: current and future locations owned by Mugambi.
- `cropEnterprises`: registered crop types/varieties, with location and plot references.
- `livestockGroups`: animal groups, species, breed and headcount.
- `inventoryItems`: input stock catalogue and opening balances.
- `inventoryMovements`: received, used and wasted stock movements.
- `expenses`: dated operating costs, category, amount, payment status, location, production stage and optional enterprise reference.
- `capitalEntries`: owner contributions, loans received, asset purchases, owner withdrawals and loan repayments (kept outside routine operating expenses).
- `productionRecords`: crop harvests and weight-based livestock outputs, with losses.
- `sales`: enterprise, quantity, unit price, calculated revenue and payment status.
- `workLogs`: activity, location, enterprise, people, hours and equipment.
- `notifications`: generated alerts and read state (or derive alerts from live records).

Every record should include `ownerUid`, `farmId` (or equivalent), `createdAt` and `updatedAt`. Use stable document IDs and server timestamps in production.

## Backend responsibilities and safeguards

1. Supabase Auth authenticates users before the app loads or mutates cloud records. Keep account recovery and authentication protections configured in the Supabase project.
2. Scope every query and mutation to the authenticated owner's farm. Future locations are children of the same owner's farm workspace; they are not separate branch-manager accounts.
3. Enforce Firestore Security Rules or API authorization on the server. Do not trust a `userId` supplied by the browser.
4. Keep Firebase Admin credentials, service-account keys and privileged deletion logic out of front-end JavaScript.
5. Implement `deleteAllWorkspaceData()` as an authenticated server-side operation. It should delete the owner's related documents and any associated Storage files, then confirm completion. The UI will not pretend that local deletion has removed cloud data.
6. `loadWorkspace()` returns records in the shape used by `emptyData()` in `app.js`, then hydrates the interface after authentication.
7. Implement `saveRecord(collectionName, record)` as a validated create/upsert operation with server timestamps.
8. Implement `deleteRecord(collectionName, recordId)` with owner scoping. When a location or enterprise is deleted, preserve the financial records and clear their references rather than deleting history. Consider an offline queue only after the core sync behaviour is reliable.

## Financial calculation rules

- **Recorded revenue** = sum of recorded sale values.
- **Recorded operating expenses** = sum of operating expense records entered in the Expenses module.
- **Recorded operating result** = recorded sales revenue − recorded operating expenses.
- Capital introduced, loans and major asset purchases are recorded separately in Capital & Assets; they are not silently treated as ordinary operating expenses.
- **Net profit margin** = net profit ÷ total revenue × 100, but only when all relevant production and overhead costs have been entered.
- **Sale value** = quantity in kg × price per kg (KES).
- **Stock balance** = opening stock + received − used − wasted (stored in kg).
- Dashboard, analytics and report summaries can be filtered by date range and farm location. Records linked to a crop or livestock group inherit its location when no location is selected in the form.

Do not count stock purchase and stock consumption as two separate expenses for the same goods. The preview records stock movements separately from expenses to reduce double counting; Mugambi should enter the actual purchase cost once in Expenses. A future backend should document whether it uses cash-basis or accrual-basis reporting.

For true enterprise profitability, assign direct expenses to the correct crop or livestock group. Shared costs should be allocated with a documented basis (for example, usage hours or area), and unassigned costs should remain visible rather than being silently split.

## Measurement rules

- Weight-based quantities: kg as the canonical storage unit; tonnes as a display/input conversion.
- Money: KES.
- Land: an area unit (acres or hectares).
- Livestock population: headcount.
- Labour: hours / people.

Do not force land area, money, animal counts or time into kg/tonnes. That would corrupt the records.

## Deliberately not included in this first front-end

- Predictive weather / disease AI, drone imagery, GPS tracking or automated field sensors.
- Full accounting, tax, payroll or complex depreciation modules.
- Branch-manager roles and a multi-company franchise structure.
- AI financial advice or autonomous changes to farm records.

These can be evaluated after Mugambi validates the core workflow.


## Reference reading

These references informed the record categories and backend hand-off guidance:

- [University of Wisconsin Extension — Collecting and Organizing Your Farm Records](https://farms.extension.wisc.edu/articles/collecting-and-organizing-records/) — explains why physical production records and financial records should be captured together.
- [Kenya Climate-Smart Agriculture Project — Farming as a Business Extension Manual](https://www.kcepcral.go.ke/wp-content/uploads/2017/04/KCEP-Farming-as-a-business-Extension-manual.pdf) — Kenyan context for tracking input costs, sales, farm inventory, production and profit/loss.
- [Firebase — Add Firebase to your JavaScript project](https://firebase.google.com/docs/web/setup) — recommends the modular JavaScript SDK for production web apps.
- [Firebase — Writing conditions for Cloud Firestore Security Rules](https://firebase.google.com/docs/firestore/security/rules-conditions) — explains user-scoped access, data validation and the fact that security rules are not query filters.
- [Firebase — Avoid insecure rules](https://firebase.google.com/docs/rules/insecure-rules) — warns against granting all signed-in users unrestricted database access.

The first release should prioritise reliable record capture and auditable financial calculations. More advanced automation should be added only after Mugambi validates the core workflow.
