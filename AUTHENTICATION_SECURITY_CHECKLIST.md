# AUTHENTICATION & AUTHORIZATION SECURITY CHECKLIST
## Master Prompt for Claude Code Development Sessions

### PURPOSE
This checklist must be followed during ALL development sessions to prevent authentication/authorization issues where authenticated-only features are exposed to unauthenticated users.

---

## 🔒 CRITICAL SECURITY PRINCIPLES

### 1. **Always Check Authentication State Before Rendering**
**Rule**: Every component that shows user-specific data or authenticated-only features MUST check authentication state.

**Bad Example** ❌
```javascript
const SomeComponent = () => {
  return (
    <div>
      {/* Rendered regardless of authentication */}
      <UserProgressTracker />
      <PrivateData />
    </div>
  );
};
```

**Good Example** ✅
```javascript
const SomeComponent = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);

  return (
    <div>
      {/* Only render if authenticated */}
      {user && organization && (
        <>
          <UserProgressTracker />
          <PrivateData />
        </>
      )}
    </div>
  );
};
```

---

## 📋 AUTHENTICATION CHECKLIST

### Before Implementing ANY Component:

#### ☑️ **Step 1: Identify Component Type**
- [ ] Is this a **Public Component** (visible to everyone)?
  - Examples: Login, Register, Landing page, Public pricing
- [ ] Is this an **Authenticated Component** (requires login)?
  - Examples: Dashboard, Patient data, Billing, Settings
- [ ] Is this a **Role-Based Component** (requires specific role)?
  - Examples: Admin panel, Doctor-only features, Pharmacist tools

#### ☑️ **Step 2: Implement Appropriate Guards**

**For Public Components:**
```javascript
// No authentication required
// Component renders for everyone
const PublicComponent = () => {
  return <div>Public Content</div>;
};
```

**For Authenticated Components:**
```javascript
const AuthenticatedComponent = () => {
  const user = useSelector(selectUser);

  // Early return if not authenticated
  if (!user) {
    return null; // or redirect to login
  }

  return <div>Authenticated Content</div>;
};
```

**For Role-Based Components:**
```javascript
const AdminComponent = () => {
  const user = useSelector(selectUser);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/unauthorized" />;
  }

  return <div>Admin Content</div>;
};
```

#### ☑️ **Step 3: Check Routing Protection**
- [ ] Is the route wrapped with `<ProtectedRoute>`?
- [ ] Are public routes wrapped with `<PublicRoute>`?
- [ ] Does the route match the component's authentication requirements?

**Example:**
```javascript
// Protected route - requires authentication
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>

// Public route - redirects if authenticated
<Route
  path="/login"
  element={
    <PublicRoute>
      <LoginPage />
    </PublicRoute>
  }
/>
```

---

## 🎯 COMMON AUTHENTICATION PITFALLS

### ❌ **Pitfall 1: Global Components Without Auth Checks**
**Problem**: Components rendered in App.jsx without authentication guards

**Issue Discovered**: UserProgressTracker was visible on landing page

**Fix Applied**:
```javascript
// BEFORE ❌
return (
  <OnboardingContext.Provider value={contextValue}>
    {children}
    <UserProgressTracker />
  </OnboardingContext.Provider>
);

// AFTER ✅
return (
  <OnboardingContext.Provider value={contextValue}>
    {children}
    {user && organization && (
      <UserProgressTracker />
    )}
  </OnboardingContext.Provider>
);
```

### ❌ **Pitfall 2: Navigation Items Without Role Checks**
**Problem**: Menu items visible to users who don't have access

**Prevention**:
```javascript
const NavigationMenu = () => {
  const user = useSelector(selectUser);
  const featureFlags = useSelector(selectFeatureFlags);

  return (
    <nav>
      {/* Always visible */}
      <Link to="/">Home</Link>

      {/* Only for authenticated users */}
      {user && (
        <>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/patients">Patients</Link>
        </>
      )}

      {/* Only for admins */}
      {user?.role === 'admin' && (
        <Link to="/admin">Admin Panel</Link>
      )}

      {/* Feature flag protected */}
      {featureFlags?.AI_INSIGHTS_PAGE && (
        <Link to="/ai/insights">AI Insights</Link>
      )}
    </nav>
  );
};
```

### ❌ **Pitfall 3: API Calls Without Token Checks**
**Problem**: Frontend making API calls that will fail due to missing authentication

**Prevention**:
```javascript
const fetchUserData = async () => {
  const token = getAuthToken();

  if (!token) {
    console.error('No auth token available');
    return null;
  }

  try {
    const response = await fetch('/api/user/data', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return await response.json();
  } catch (error) {
    console.error('API call failed:', error);
    return null;
  }
};
```

### ❌ **Pitfall 4: Feature Flags Without Subscription Checks**
**Problem**: Features visible to users who haven't paid for them

**Prevention**:
```javascript
const FeatureComponent = () => {
  const featureFlags = useSelector(selectFeatureFlags);
  const subscription = useSelector(selectSubscription);

  if (!featureFlags?.ADVANCED_ANALYTICS ||
      !subscription?.tier === 'enterprise') {
    return (
      <UpgradePrompt
        feature="Advanced Analytics"
        requiredTier="enterprise"
      />
    );
  }

  return <AdvancedAnalytics />;
};
```

---

## 🧪 TESTING CHECKLIST

### Manual Testing Steps:

#### Test 1: **Unauthenticated User Access**
- [ ] Open application in incognito/private window
- [ ] Visit landing page - should NOT see any authenticated content
- [ ] Try to access protected routes - should redirect to login
- [ ] Check for any visible user-specific widgets or data
- [ ] Verify no API calls are made with user tokens

#### Test 2: **Authenticated User Access**
- [ ] Login with valid credentials
- [ ] Verify all appropriate features are visible
- [ ] Check that navigation items match user's role and subscription
- [ ] Verify feature flags are working correctly
- [ ] Test logout - ensure all user data is cleared

#### Test 3: **Role-Based Access**
- [ ] Login as different roles (admin, doctor, receptionist)
- [ ] Verify each role sees only their permitted features
- [ ] Try to access unauthorized routes - should show error or redirect
- [ ] Check that role-specific API endpoints are protected

#### Test 4: **Feature Flag Access**
- [ ] Test with different subscription tiers
- [ ] Verify feature flag gating works correctly
- [ ] Test upgrade prompts for disabled features
- [ ] Verify no console errors for missing features

---

## 📝 CODE REVIEW CHECKLIST

### Before Committing Code:

#### Authentication Review:
- [ ] All new components have appropriate authentication checks
- [ ] All new routes are properly protected
- [ ] All new navigation items check user role/subscription
- [ ] All new API calls include authentication headers
- [ ] No hardcoded authentication bypasses (except for testing)

#### Component Review:
- [ ] Components rendering user data check authentication
- [ ] Global components (rendered in App.jsx) have auth guards
- [ ] Sidebar/navigation items check permissions
- [ ] Modal/dialog components check auth before displaying
- [ ] Widgets and dashboard components check auth state

#### Route Review:
- [ ] All protected routes use `<ProtectedRoute>`
- [ ] All public routes use `<PublicRoute>` if needed
- [ ] Feature-gated routes check feature flags
- [ ] Role-specific routes check user role
- [ ] Fallback routes (404) are properly handled

#### API Review:
- [ ] All API calls check for authentication token
- [ ] API calls handle 401/403 errors gracefully
- [ ] Token refresh logic is implemented
- [ ] Logout clears all tokens and session data

---

## 🔍 AUTOMATED CHECKS

### Grep Commands for Security Audit:

```bash
# Find components that might be missing auth checks
grep -r "useSelector" --include="*.jsx" --include="*.js" | grep -v "selectUser\|selectIsAuthenticated"

# Find global components rendered in App.jsx
grep -A 5 "return (" src/App.jsx | grep "<[A-Z]"

# Find routes without ProtectedRoute wrapper
grep -r "<Route" --include="*.jsx" | grep -v "ProtectedRoute\|PublicRoute"

# Find API calls without auth headers
grep -r "fetch\|axios" --include="*.js" --include="*.jsx" | grep -v "Authorization\|Bearer"
```

---

## 🚨 SECURITY ANTI-PATTERNS TO AVOID

### 1. **Trusting Client-Side Checks Only**
```javascript
// ❌ NEVER RELY ONLY ON CLIENT-SIDE AUTH
const AdminPanel = () => {
  // Only checking client-side
  if (localStorage.getItem('isAdmin') === 'true') {
    return <AdminContent />;
  }
  return null;
};
```
**Fix**: Always verify on backend + use Redux state from server validation

### 2. **Exposing Sensitive Data in Props**
```javascript
// ❌ DON'T PASS SENSITIVE DATA TO PUBLIC COMPONENTS
<PublicComponent
  userData={allUserData}
  creditCard={cardDetails}
/>
```
**Fix**: Only pass necessary, non-sensitive data

### 3. **Client-Side Role Manipulation**
```javascript
// ❌ DON'T ALLOW ROLE CHANGES CLIENT-SIDE
const changeRole = () => {
  dispatch(setUserRole('admin')); // Can be manipulated
};
```
**Fix**: Roles must only be set from authenticated backend responses

### 4. **Rendering Before Auth Check Completes**
```javascript
// ❌ RENDERS BEFORE AUTH VERIFICATION
const Dashboard = () => {
  const user = useSelector(selectUser);
  // Component renders immediately, might show unauthorized content briefly

  return (
    <div>
      {user ? <ProtectedContent /> : <Login />}
    </div>
  );
};
```
**Fix**: Use ProtectedRoute wrapper + show loading state during auth check

---

## 📦 APPROVED PATTERNS

### Pattern 1: **Conditional Rendering with Auth**
```javascript
const MyComponent = () => {
  const user = useSelector(selectUser);
  const organization = useSelector(selectOrganization);

  // Early return for unauthenticated
  if (!user || !organization) {
    return null;
  }

  return (
    <div>
      <h1>Welcome, {user.name}</h1>
      <AuthenticatedContent />
    </div>
  );
};
```

### Pattern 2: **Role-Based Rendering**
```javascript
const FeatureMenu = () => {
  const user = useSelector(selectUser);
  const ROLE_PERMISSIONS = {
    admin: ['dashboard', 'users', 'settings', 'billing'],
    doctor: ['dashboard', 'patients', 'appointments'],
    receptionist: ['patients', 'appointments', 'billing']
  };

  const allowedFeatures = ROLE_PERMISSIONS[user?.role] || [];

  return (
    <nav>
      {allowedFeatures.includes('dashboard') && <Link to="/dashboard">Dashboard</Link>}
      {allowedFeatures.includes('patients') && <Link to="/patients">Patients</Link>}
      {allowedFeatures.includes('settings') && <Link to="/settings">Settings</Link>}
    </nav>
  );
};
```

### Pattern 3: **Feature Flag Gating**
```javascript
const AdvancedFeature = () => {
  const featureFlags = useSelector(selectFeatureFlags);
  const subscription = useSelector(selectSubscription);

  if (!featureFlags?.ADVANCED_ANALYTICS) {
    return (
      <UpgradePrompt
        feature="Advanced Analytics"
        requiredTier="enterprise"
      />
    );
  }

  return <AdvancedAnalyticsComponent />;
};
```

---

## 🎓 REAL-WORLD EDGE CASES

### Edge Case 1: **Token Expiry During Session**
```javascript
const ProtectedComponent = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await dispatch(verifyToken()).unwrap();
      } catch (error) {
        // Token expired, redirect to login
        window.location.href = '/login';
      }
    };

    checkAuth();
  }, [dispatch]);

  return <Content />;
};
```

### Edge Case 2: **Multiple Tabs/Windows**
```javascript
// Listen for auth changes across tabs
useEffect(() => {
  const handleStorageChange = (e) => {
    if (e.key === 'logout-event') {
      // User logged out in another tab
      dispatch(logout());
      window.location.href = '/login';
    }
  };

  window.addEventListener('storage', handleStorageChange);
  return () => window.removeEventListener('storage', handleStorageChange);
}, [dispatch]);
```

### Edge Case 3: **Slow Network/Loading States**
```javascript
const DashboardPage = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen message="Loading..." />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  return <Dashboard />;
};
```

---

## 📚 QUICK REFERENCE

### Authentication State Selectors:
```javascript
import { selectUser, selectOrganization, selectIsAuthenticated } from '@/store/slices/authSlice';
```

### Feature Flag Selectors:
```javascript
import { selectFeatureFlags, selectHasFeature } from '@/store/slices/featureFlagSlice';
```

### Common Hooks:
```javascript
import { useAuth } from '@/hooks/useAuth';
import { useFeatureFlag } from '@/hooks/useFeatureFlag';
import { usePermissions } from '@/hooks/usePermissions';
```

---

## ✅ SUMMARY

### Every Development Session Must:
1. **Check authentication** before rendering user-specific content
2. **Verify permissions** before displaying role-based features
3. **Test unauthenticated access** to ensure no data leaks
4. **Review all global components** for auth guards
5. **Validate feature flags** are properly gated
6. **Test across different roles** and subscription tiers

### Remember:
- **Security is not optional** - it's the foundation
- **Test in incognito mode** to catch auth issues early
- **Every component accessing user data needs auth checks**
- **Feature flags !== Security** - always verify on backend too
- **When in doubt, add an auth check** - better safe than sorry

---

**Last Updated**: 2025-09-27
**Status**: Active - Use in ALL development sessions
**Priority**: CRITICAL - Authentication security is non-negotiable
