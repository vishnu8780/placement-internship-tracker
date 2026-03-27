# Placement & Internship Tracker

## Current State
The app has full role-based flows (student/admin), authentication via Internet Identity, login page with role selection, logout button, companies page, notifications, kanban dashboard, and applications CRUD. Backend is compiled with authorization mixin.

## Requested Changes (Diff)

### Add
- Backend: `registerCaller()` public function so any authenticated non-anonymous user can self-register as `#user`
- Backend: `import Nat` (currently missing, causes compilation failure)
- Frontend: Auto-call `registerCaller()` after actor creation with identity so new users are registered automatically

### Modify
- Backend: Fix `filteredApplications.sort()` → `Array.sort(filteredApplications, Application.compare)` to pass comparator
- Backend: Fix `getDashboardStats` iteration to use `for (app in filteredApplications.vals())` instead of `.values()`
- Frontend Sidebar: Show logout button when `identity` is present (not just `loginStatus === 'success'`)
- Frontend `backend.d.ts`: Add `registerCaller()` to interface

### Remove
- Nothing

## Implementation Plan
1. Fix `main.mo`: add Nat import, fix sort call, add `registerCaller` function
2. Update `backend.d.ts`: add `registerCaller(): Promise<void>`
3. Update `useActor.ts`: call `actor.registerCaller()` after creating authenticated actor
4. Update `Sidebar.tsx`: use `identity` instead of `loginStatus === 'success'` for logout button visibility
