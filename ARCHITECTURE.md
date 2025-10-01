# KLEEOH ENTERPRISE MEDICAL PLATFORM
## Declarative MVC Architecture & Design Patterns

---

# 🏗️ ARCHITECTURAL PRINCIPLES

## Core Design Philosophy

### 1. **Declarative Architecture**
- **What, not How**: Define what the system should do, not how it should do it
- **Configuration over Code**: Use configuration to drive behavior
- **Immutable State**: Prevent side effects through immutable data structures
- **Pure Functions**: Functions without side effects for predictable behavior

### 2. **MVC Pattern Implementation**
```
Model (Data Layer) ←→ Controller (Business Logic) ←→ View (Presentation)
     ↓                        ↓                         ↓
   Database              Feature Flags              React Components
   Services              Middleware                 UI Components
   Entities              Validation                 Layouts
```

### 3. **Design Patterns Applied**
- **Factory Pattern**: Component creation based on feature flags
- **Strategy Pattern**: Different algorithms based on subscription tiers
- **Observer Pattern**: Real-time updates and notifications
- **Decorator Pattern**: Feature enhancement through flags
- **Repository Pattern**: Data access abstraction
- **Command Pattern**: Action dispatching in Redux
- **Facade Pattern**: Simplified API interfaces

---

# 🎨 FRONTEND ARCHITECTURE (DECLARATIVE)

## Component Design Patterns

### 1. **Feature Flag Factory Pattern**
```javascript
// FeatureComponentFactory.js - Creates components based on flags
export class FeatureComponentFactory {
  static createComponent(componentType, featureFlags, props) {
    const componentMap = {
      'patient-card': {
        'basic': () => import('./PatientCard-basic'),
        'photo': () => import('./PatientCard-photo'),
        'ai': () => import('./PatientCard-ai'),
        'enterprise': () => import('./PatientCard-enterprise')
      },
      'dashboard': {
        'starter': () => import('./Dashboard-starter'),
        'professional': () => import('./Dashboard-professional'),
        'enterprise': () => import('./Dashboard-enterprise')
      }
    };

    const variant = this.determineVariant(componentType, featureFlags);
    return componentMap[componentType][variant]?.() || componentMap[componentType]['basic']?.();
  }

  static determineVariant(componentType, flags) {
    // Declarative logic to determine component variant
    if (flags.AI_ENABLED && flags.ENTERPRISE_TIER) return 'enterprise';
    if (flags.PHOTO_UPLOAD_ENABLED) return 'photo';
    if (flags.AI_ENABLED) return 'ai';
    return 'basic';
  }
}
```

### 2. **Declarative Component Structure**
```javascript
// PatientCard.jsx - Declarative component definition
import React from 'react';
import { useFeatureConfig } from '../hooks/useFeatureConfig';
import { ComponentRenderer } from '../utils/ComponentRenderer';

const PatientCard = ({ patient, ...props }) => {
  // Declarative configuration based on feature flags
  const config = useFeatureConfig('patient-card', {
    features: [
      { flag: 'PATIENT_PHOTO_UPLOAD', component: 'PhotoSection' },
      { flag: 'PATIENT_QR_CODE_GENERATION', component: 'QRSection' },
      { flag: 'PATIENT_AI_RISK_SCORE', component: 'AIRiskSection' },
      { flag: 'PATIENT_TIMELINE_VIEW', component: 'TimelineSection' }
    ],
    layout: {
      default: ['BasicInfo', 'ContactInfo'],
      professional: ['BasicInfo', 'PhotoSection', 'ContactInfo', 'QRSection'],
      enterprise: ['BasicInfo', 'PhotoSection', 'AIRiskSection', 'ContactInfo', 'QRSection', 'TimelineSection']
    }
  });

  return (
    <Card>
      <ComponentRenderer config={config} data={patient} {...props} />
    </Card>
  );
};
```

### 3. **State Management (Declarative Redux)**
```javascript
// featureFlagSlice.js - Declarative state management
import { createSlice } from '@reduxjs/toolkit';

const featureFlagSlice = createSlice({
  name: 'featureFlags',
  initialState: {
    flags: {},
    subscription: null,
    modules: [],
    limits: {}
  },
  reducers: {
    // Declarative reducers
    setFeatureFlags: (state, action) => {
      state.flags = action.payload;
    },
    updateSubscription: (state, action) => {
      state.subscription = action.payload;
      // Automatically derive feature flags from subscription
      state.flags = deriveFeatureFlagsFromSubscription(action.payload);
    },
    enableFeature: (state, action) => {
      state.flags[action.payload] = true;
    },
    disableFeature: (state, action) => {
      state.flags[action.payload] = false;
    }
  }
});

// Pure function to derive flags from subscription
const deriveFeatureFlagsFromSubscription = (subscription) => {
  const flagMappings = {
    'starter': ['CORE_DASHBOARD_PAGE', 'CORE_PATIENTS_PAGE', 'PATIENT_LIMIT_500'],
    'professional': ['PATIENT_PHOTO_UPLOAD', 'QR_GENERATION', 'ADVANCED_REPORTS'],
    'enterprise': ['AI_INSIGHTS', 'VOICE_TO_TEXT', 'UNLIMITED_PATIENTS']
  };

  return flagMappings[subscription.tier]?.reduce((flags, flag) => ({
    ...flags,
    [flag]: true
  }), {}) || {};
};
```

## UI Component Patterns

### 1. **Higher-Order Component (HOC) Pattern**
```javascript
// withFeatureFlag.js - HOC for feature flag protection
import React from 'react';
import { useFeatureFlag } from '../hooks/useFeatureFlag';

export const withFeatureFlag = (flag, fallbackComponent = null) => (WrappedComponent) => {
  return React.forwardRef((props, ref) => {
    const isEnabled = useFeatureFlag(flag);

    if (!isEnabled) {
      return fallbackComponent ? React.createElement(fallbackComponent, props) : null;
    }

    return <WrappedComponent {...props} ref={ref} />;
  });
};

// Usage
const EnhancedPatientCard = withFeatureFlag('PATIENT_PHOTO_UPLOAD')(PatientCard);
```

### 2. **Render Props Pattern**
```javascript
// FeatureGate.jsx - Render props for feature gating
export const FeatureGate = ({ flag, children, fallback, requireAll = [], requireAny = [] }) => {
  const flags = useFeatureFlags([flag, ...requireAll, ...requireAny]);

  const isEnabled = useMemo(() => {
    if (flag && !flags[flag]) return false;
    if (requireAll.length && !requireAll.every(f => flags[f])) return false;
    if (requireAny.length && !requireAny.some(f => flags[f])) return false;
    return true;
  }, [flags, flag, requireAll, requireAny]);

  return isEnabled ? children : (fallback || null);
};

// Usage - Declarative feature gating
<FeatureGate
  flag="PATIENT_AI_RISK_SCORE"
  requireAll={["AI_ASSISTANT", "ENTERPRISE_TIER"]}
  fallback={<BasicRiskScore />}
>
  <AIRiskScoreWidget />
</FeatureGate>
```

### 3. **Composition Pattern**
```javascript
// Dashboard.jsx - Composition over inheritance
import { DashboardConfig } from '../config/dashboardConfig';

const Dashboard = () => {
  const { widgets, layout } = useDashboardConfig();

  return (
    <DashboardLayout layout={layout}>
      {widgets.map(widget => (
        <FeatureGate key={widget.id} flag={widget.flag}>
          <DashboardWidget {...widget} />
        </FeatureGate>
      ))}
    </DashboardLayout>
  );
};

// dashboardConfig.js - Declarative configuration
export const DashboardConfig = {
  starter: {
    layout: 'simple-grid',
    widgets: [
      { id: 'patient-count', component: 'PatientCountWidget', flag: 'CORE_DASHBOARD_PAGE' },
      { id: 'appointment-today', component: 'TodayAppointmentsWidget', flag: 'CORE_DASHBOARD_PAGE' }
    ]
  },
  enterprise: {
    layout: 'advanced-grid',
    widgets: [
      { id: 'ai-insights', component: 'AIInsightsWidget', flag: 'AI_INSIGHTS_PAGE' },
      { id: 'revenue-analytics', component: 'RevenueWidget', flag: 'DASHBOARD_REVENUE_WIDGET' },
      { id: 'predictive-analytics', component: 'PredictiveWidget', flag: 'PREDICTIVE_ANALYTICS' }
    ]
  }
};
```

---

# ⚙️ BACKEND ARCHITECTURE (DECLARATIVE)

## Controller Layer Design

### 1. **Declarative Route Configuration**
```javascript
// routeConfig.js - Declarative route definitions
export const RouteConfig = {
  '/api/patients': {
    GET: {
      controller: 'PatientController.list',
      middleware: ['auth', 'multiTenant'],
      featureFlags: ['CORE_PATIENTS_PAGE'],
      validation: 'listPatientsSchema',
      rateLimit: '100/hour'
    },
    POST: {
      controller: 'PatientController.create',
      middleware: ['auth', 'multiTenant', 'usageLimit'],
      featureFlags: ['CORE_PATIENT_REGISTRATION'],
      validation: 'createPatientSchema',
      usageLimit: 'PATIENT_LIMIT'
    }
  },
  '/api/patients/:id/photo': {
    POST: {
      controller: 'PatientController.uploadPhoto',
      middleware: ['auth', 'multiTenant', 'fileUpload'],
      featureFlags: ['PATIENT_PHOTO_UPLOAD'],
      validation: 'photoUploadSchema'
    }
  },
  '/api/ai/insights': {
    GET: {
      controller: 'AIController.getInsights',
      middleware: ['auth', 'multiTenant', 'featureFlag'],
      featureFlags: ['AI_INSIGHTS_PAGE', 'AI_ASSISTANT'],
      usageLimit: 'AI_QUERIES_LIMIT'
    }
  }
};
```

### 2. **Strategy Pattern for Business Logic**
```javascript
// services/BillingStrategy.js - Strategy pattern implementation
export class BillingStrategyFactory {
  static createStrategy(subscriptionTier, organizationType) {
    const strategies = {
      'starter': BasicBillingStrategy,
      'professional': AdvancedBillingStrategy,
      'enterprise': EnterpriseBillingStrategy
    };

    return new strategies[subscriptionTier](organizationType);
  }
}

class BasicBillingStrategy {
  calculateDiscount(amount, discountType) {
    // Basic discount logic
    return discountType === 'senior' ? amount * 0.1 : 0;
  }

  getAvailablePaymentMethods() {
    return ['cash', 'card'];
  }
}

class EnterpriseBillingStrategy {
  calculateDiscount(amount, discountType) {
    // Advanced discount logic with multiple tiers
    const discountRules = {
      'senior': 0.15,
      'employee': 0.2,
      'insurance': 0.25,
      'bulk': amount > 10000 ? 0.1 : 0
    };
    return amount * (discountRules[discountType] || 0);
  }

  getAvailablePaymentMethods() {
    return ['cash', 'card', 'insurance', 'emi', 'corporate'];
  }
}
```

### 3. **Repository Pattern for Data Access**
```javascript
// repositories/BaseRepository.js - Abstract repository
export class BaseRepository {
  constructor(model, orgId) {
    this.model = model;
    this.orgId = orgId;
  }

  // Declarative query building
  async find(criteria = {}) {
    return this.model.find({
      ...criteria,
      org_id: this.orgId,
      deleted_at: null
    });
  }

  async create(data) {
    return this.model.create({
      ...data,
      org_id: this.orgId,
      created_at: new Date()
    });
  }
}

// repositories/PatientRepository.js - Specific repository
export class PatientRepository extends BaseRepository {
  constructor(orgId) {
    super(Patient, orgId);
  }

  async findWithFeatureData(patientId, enabledFeatures) {
    const baseQuery = { id: patientId };

    // Declaratively include fields based on features
    const selectFields = this.buildSelectFields(enabledFeatures);

    return this.model.findOne(baseQuery).select(selectFields);
  }

  buildSelectFields(features) {
    const fieldMappings = {
      'PATIENT_PHOTO_UPLOAD': 'photo_path',
      'PATIENT_QR_CODE_GENERATION': 'qr_code_hash',
      'PATIENT_AI_RISK_SCORE': 'risk_score ai_analysis',
      'PATIENT_TIMELINE_VIEW': 'health_timeline'
    };

    const baseFields = 'id first_name last_name mobile_primary';
    const featureFields = features
      .map(feature => fieldMappings[feature])
      .filter(Boolean)
      .join(' ');

    return `${baseFields} ${featureFields}`;
  }
}
```

## Middleware Design Patterns

### 1. **Chain of Responsibility Pattern**
```javascript
// middleware/MiddlewareChain.js
export class MiddlewareChain {
  constructor() {
    this.middlewares = [];
  }

  use(middleware) {
    this.middlewares.push(middleware);
    return this;
  }

  async execute(req, res, next) {
    let index = 0;

    const dispatch = async (i) => {
      if (i >= this.middlewares.length) return next();

      const middleware = this.middlewares[i];
      await middleware(req, res, () => dispatch(i + 1));
    };

    await dispatch(0);
  }
}

// Usage - Declarative middleware composition
const patientRoute = new MiddlewareChain()
  .use(authMiddleware)
  .use(multiTenantMiddleware)
  .use(featureFlagMiddleware(['CORE_PATIENTS_PAGE']))
  .use(usageLimitMiddleware('PATIENT_LIMIT'))
  .use(validationMiddleware(patientSchema));
```

### 2. **Decorator Pattern for Feature Enhancement**
```javascript
// decorators/FeatureDecorator.js
export class FeatureDecorator {
  static enhance(service, features) {
    return new Proxy(service, {
      get(target, prop) {
        const originalMethod = target[prop];

        if (typeof originalMethod === 'function') {
          return function(...args) {
            // Check feature flags before method execution
            const requiredFeatures = this.getRequiredFeatures(prop);
            if (!this.hasRequiredFeatures(requiredFeatures, features)) {
              throw new FeatureNotAvailableError(requiredFeatures);
            }

            return originalMethod.apply(target, args);
          };
        }

        return originalMethod;
      }
    });
  }
}

// Usage
const enhancedPatientService = FeatureDecorator.enhance(
  new PatientService(),
  userFeatureFlags
);
```

---

# 🗄️ MODEL LAYER (DECLARATIVE)

## Entity Design Patterns

### 1. **Value Objects Pattern**
```javascript
// models/valueObjects/Money.js
export class Money {
  constructor(amount, currency = 'INR') {
    this.amount = amount;
    this.currency = currency;
    Object.freeze(this); // Immutable
  }

  add(other) {
    if (this.currency !== other.currency) {
      throw new Error('Cannot add different currencies');
    }
    return new Money(this.amount + other.amount, this.currency);
  }

  multiply(factor) {
    return new Money(this.amount * factor, this.currency);
  }

  format() {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: this.currency
    }).format(this.amount);
  }
}

// models/valueObjects/PatientIdentifier.js
export class PatientIdentifier {
  constructor(uhid, orgId) {
    this.uhid = uhid;
    this.orgId = orgId;
    this.validate();
    Object.freeze(this);
  }

  validate() {
    if (!this.uhid || this.uhid.length < 6) {
      throw new Error('Invalid UHID format');
    }
  }

  toString() {
    return `${this.orgId}-${this.uhid}`;
  }
}
```

### 2. **Domain Events Pattern**
```javascript
// events/DomainEvent.js
export class DomainEvent {
  constructor(type, payload, metadata = {}) {
    this.id = generateUUID();
    this.type = type;
    this.payload = payload;
    this.metadata = {
      ...metadata,
      timestamp: new Date(),
      version: '1.0'
    };
    Object.freeze(this);
  }
}

// events/PatientEvents.js
export class PatientRegisteredEvent extends DomainEvent {
  constructor(patient, orgId) {
    super('PATIENT_REGISTERED', {
      patientId: patient.id,
      orgId,
      uhid: patient.uhid
    });
  }
}

// Event handlers
export class PatientEventHandlers {
  static async handlePatientRegistered(event) {
    const { patientId, orgId } = event.payload;

    // Declarative event handling
    await Promise.all([
      QRCodeService.generateEmergencyQR(patientId),
      NotificationService.sendWelcomeEmail(patientId),
      AnalyticsService.trackPatientRegistration(orgId)
    ]);
  }
}
```

### 3. **Specification Pattern**
```javascript
// specifications/PatientSpecifications.js
export class PatientSpecification {
  constructor(criteria) {
    this.criteria = criteria;
  }

  isSatisfiedBy(patient) {
    return this.criteria.every(criterion =>
      criterion.test(patient)
    );
  }

  and(other) {
    return new PatientSpecification([
      ...this.criteria,
      ...other.criteria
    ]);
  }

  or(other) {
    return new PatientSpecification([
      {
        test: (patient) =>
          this.isSatisfiedBy(patient) || other.isSatisfiedBy(patient)
      }
    ]);
  }
}

// Declarative specifications
export const PatientSpecs = {
  isEligibleForQR: new PatientSpecification([
    { test: (p) => p.mobileHealthEnabled },
    { test: (p) => p.privacyConsent },
    { test: (p) => p.status === 'Active' }
  ]),

  requiresPhotoUpdate: new PatientSpecification([
    { test: (p) => !p.photoPath },
    { test: (p) => p.registeredDaysAgo > 7 }
  ]),

  isHighRisk: new PatientSpecification([
    { test: (p) => p.riskScore > 75 },
    { test: (p) => p.chronicConditions.length > 2 }
  ])
};
```

---

# 🔄 SERVICE LAYER PATTERNS

## Command Pattern Implementation

### 1. **Command Pattern for Actions**
```javascript
// commands/Command.js
export class Command {
  constructor(payload) {
    this.payload = payload;
    this.timestamp = new Date();
    this.id = generateUUID();
  }

  async execute() {
    throw new Error('Execute method must be implemented');
  }

  async undo() {
    throw new Error('Undo method must be implemented');
  }
}

// commands/CreatePatientCommand.js
export class CreatePatientCommand extends Command {
  constructor(patientData, orgId, userId) {
    super({ patientData, orgId, userId });
  }

  async execute() {
    // Declarative validation
    await this.validate();

    // Execute business logic
    const patient = await PatientService.create(this.payload.patientData);

    // Emit domain events
    EventBus.emit(new PatientRegisteredEvent(patient, this.payload.orgId));

    return patient;
  }

  async validate() {
    const validator = new PatientValidator(this.payload.patientData);
    await validator.validate();
  }

  async undo() {
    // Compensation logic
    await PatientService.deactivate(this.result.id);
  }
}
```

### 2. **Observer Pattern for Events**
```javascript
// events/EventBus.js
export class EventBus {
  constructor() {
    this.subscribers = new Map();
  }

  subscribe(eventType, handler) {
    if (!this.subscribers.has(eventType)) {
      this.subscribers.set(eventType, []);
    }
    this.subscribers.get(eventType).push(handler);
  }

  emit(event) {
    const handlers = this.subscribers.get(event.type) || [];

    // Parallel execution of handlers
    return Promise.all(
      handlers.map(handler =>
        this.safeExecute(handler, event)
      )
    );
  }

  async safeExecute(handler, event) {
    try {
      await handler(event);
    } catch (error) {
      console.error(`Event handler failed for ${event.type}:`, error);
      // Could emit a FailedEventHandling event here
    }
  }
}

// Declarative event subscription
EventBus.subscribe('PATIENT_REGISTERED', PatientEventHandlers.handlePatientRegistered);
EventBus.subscribe('PATIENT_REGISTERED', AnalyticsEventHandlers.trackRegistration);
EventBus.subscribe('PATIENT_REGISTERED', NotificationEventHandlers.sendWelcome);
```

### 3. **Factory Pattern for Service Creation**
```javascript
// services/ServiceFactory.js
export class ServiceFactory {
  static createPatientService(orgId, featureFlags) {
    const baseService = new PatientService(orgId);

    // Declaratively enhance service based on features
    const enhancers = [
      featureFlags.PATIENT_PHOTO_UPLOAD && PhotoUploadEnhancer,
      featureFlags.PATIENT_QR_CODE_GENERATION && QRCodeEnhancer,
      featureFlags.PATIENT_AI_RISK_SCORE && AIRiskEnhancer
    ].filter(Boolean);

    return enhancers.reduce(
      (service, Enhancer) => new Enhancer(service),
      baseService
    );
  }
}

// enhancers/PhotoUploadEnhancer.js
export class PhotoUploadEnhancer {
  constructor(patientService) {
    this.patientService = patientService;
  }

  async create(patientData) {
    const patient = await this.patientService.create(patientData);

    // Enhanced functionality
    if (patientData.photo) {
      await this.uploadPhoto(patient.id, patientData.photo);
    }

    return patient;
  }

  async uploadPhoto(patientId, photo) {
    // Photo upload logic
    const photoPath = await FileService.upload(photo, 'patient-photos');
    await this.patientService.updatePhoto(patientId, photoPath);
  }
}
```

---

# 📋 CONFIGURATION-DRIVEN ARCHITECTURE

## Declarative Configuration Management

### 1. **Feature Configuration**
```javascript
// config/featureConfig.js
export const FeatureConfig = {
  patient: {
    registration: {
      fields: {
        basic: ['firstName', 'lastName', 'mobile', 'dateOfBirth'],
        professional: ['photo', 'emergencyContacts', 'insurance'],
        enterprise: ['biometrics', 'aiRiskFactors', 'chronicConditions']
      },
      validation: {
        mobile: { required: true, pattern: /^[0-9]{10}$/ },
        email: { required: false, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
      },
      workflow: {
        steps: ['basicInfo', 'contactInfo', 'medicalHistory', 'consent'],
        conditionalSteps: {
          'insurance': { condition: 'hasInsurance', step: 'insuranceDetails' },
          'photo': { condition: 'PATIENT_PHOTO_UPLOAD', step: 'photoUpload' }
        }
      }
    }
  },

  billing: {
    calculation: {
      discountRules: {
        senior: { percentage: 10, eligibilityAge: 60 },
        employee: { percentage: 15, requiresVerification: true },
        bulk: { percentage: 5, minimumAmount: 10000 }
      },
      taxRules: {
        gst: { rate: 18, applicableServices: ['consultation', 'procedures'] },
        exemptions: ['emergency', 'government_scheme']
      }
    }
  }
};
```

### 2. **Subscription Configuration**
```javascript
// config/subscriptionConfig.js
export const SubscriptionConfig = {
  tiers: {
    starter: {
      price: 49,
      features: [
        'CORE_DASHBOARD_PAGE',
        'CORE_PATIENTS_PAGE',
        'BASIC_BILLING'
      ],
      limits: {
        patients: 500,
        users: 2,
        storage: '1GB'
      },
      modules: {
        included: [],
        choices: 1,
        available: ['hms', 'dental', 'pharmacy']
      }
    },
    enterprise: {
      price: 299,
      features: [
        'ALL_CORE_FEATURES',
        'AI_INSIGHTS',
        'VOICE_TO_TEXT',
        'ADVANCED_ANALYTICS'
      ],
      limits: {
        patients: 'unlimited',
        users: 'unlimited',
        storage: '100GB'
      },
      modules: {
        included: ['hms', 'dental', 'pharmacy', 'ai'],
        choices: 'all',
        available: 'all'
      }
    }
  },

  addons: {
    'AI_ASSISTANT': {
      price: 50,
      features: ['AI_DIAGNOSTIC_SUGGESTIONS', 'VOICE_TO_TEXT'],
      dependencies: ['CORE_PATIENTS_PAGE']
    },
    'OCR_PRO': {
      price: 25,
      features: ['OCR_UNLIMITED', 'AUTO_EXTRACTION'],
      credits: { monthly: 1000, overage: 0.05 }
    }
  }
};
```

### 3. **Workflow Configuration**
```javascript
// config/workflowConfig.js
export const WorkflowConfig = {
  patientRegistration: {
    name: 'Patient Registration',
    steps: [
      {
        id: 'basic-info',
        component: 'BasicInfoForm',
        validation: 'basicInfoSchema',
        required: true
      },
      {
        id: 'photo-upload',
        component: 'PhotoUploadForm',
        condition: { flag: 'PATIENT_PHOTO_UPLOAD' },
        required: false
      },
      {
        id: 'insurance-details',
        component: 'InsuranceForm',
        condition: {
          flag: 'INSURANCE_MANAGEMENT',
          field: 'hasInsurance',
          value: true
        },
        required: false
      },
      {
        id: 'consent',
        component: 'ConsentForm',
        required: true
      }
    ],
    transitions: {
      'basic-info': 'photo-upload',
      'photo-upload': 'insurance-details',
      'insurance-details': 'consent',
      'consent': 'complete'
    }
  },

  billing: {
    name: 'Billing Workflow',
    steps: [
      {
        id: 'service-selection',
        component: 'ServiceSelectionForm',
        required: true
      },
      {
        id: 'discount-application',
        component: 'DiscountForm',
        condition: { flag: 'ADVANCED_DISCOUNTS' },
        required: false
      },
      {
        id: 'payment-processing',
        component: 'PaymentForm',
        required: true
      }
    ]
  }
};
```

---

# 🔧 DEPENDENCY INJECTION & INVERSION OF CONTROL

## Container Pattern Implementation

```javascript
// container/DIContainer.js
export class DIContainer {
  constructor() {
    this.services = new Map();
    this.singletons = new Map();
  }

  register(name, factory, options = {}) {
    this.services.set(name, {
      factory,
      singleton: options.singleton || false,
      dependencies: options.dependencies || []
    });
  }

  resolve(name) {
    const service = this.services.get(name);
    if (!service) {
      throw new Error(`Service ${name} not registered`);
    }

    if (service.singleton && this.singletons.has(name)) {
      return this.singletons.get(name);
    }

    // Resolve dependencies
    const dependencies = service.dependencies.map(dep => this.resolve(dep));
    const instance = service.factory(...dependencies);

    if (service.singleton) {
      this.singletons.set(name, instance);
    }

    return instance;
  }
}

// Setup DI Container
const container = new DIContainer();

// Register services declaratively
container.register('PatientRepository', (db, orgId) => new PatientRepository(db, orgId), {
  dependencies: ['Database', 'OrganizationId']
});

container.register('PatientService', (repo, eventBus) => new PatientService(repo, eventBus), {
  dependencies: ['PatientRepository', 'EventBus'],
  singleton: true
});

container.register('FeatureFlagService', () => new FeatureFlagService(), {
  singleton: true
});
```

---

# 🎯 SUMMARY OF DESIGN PATTERNS

## Applied Patterns Overview

| Pattern | Layer | Purpose | Implementation |
|---------|-------|---------|----------------|
| **Factory** | All | Component/Service creation | FeatureComponentFactory, ServiceFactory |
| **Strategy** | Business | Algorithm selection | BillingStrategy, ValidationStrategy |
| **Observer** | Events | Loose coupling | EventBus, Domain Events |
| **Decorator** | Services | Feature enhancement | FeatureDecorator, ServiceEnhancers |
| **Repository** | Data | Data access abstraction | BaseRepository, PatientRepository |
| **Command** | Actions | Encapsulate operations | CreatePatientCommand, BillingCommand |
| **Specification** | Domain | Business rules | PatientSpecifications |
| **Value Object** | Domain | Immutable data | Money, PatientIdentifier |
| **Facade** | API | Simplified interfaces | APIFacade, ServiceFacade |
| **Chain of Responsibility** | Middleware | Request processing | MiddlewareChain |

## Benefits Achieved

1. **Maintainability**: Clear separation of concerns
2. **Testability**: Isolated, pure functions
3. **Scalability**: Modular, composable architecture
4. **Flexibility**: Configuration-driven behavior
5. **Reusability**: Shared patterns across modules
6. **Reliability**: Immutable state, predictable behavior

---

*Last Updated: Current Session*
*Version: 1.0*
*Status: Complete Declarative Architecture Guide*
*Next Update: Add implementation examples as development progresses*