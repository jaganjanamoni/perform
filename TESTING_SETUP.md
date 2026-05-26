# Testing Setup Guide

This project has testing configured for both backend (Jest) and frontend (Vitest).

## Prerequisites

Install test dependencies:

```bash
# Root level - installs all dependencies
npm run install:all

# OR install individually

# Backend
cd backend && npm install --save-dev jest supertest

# Frontend  
cd frontend && npm install --save-dev vitest @testing-library/react @testing-library/jest-dom jsdom
```

## Running Tests

### Run all tests (root)
```bash
npm test
```

### Run backend tests only
```bash
npm run backend:test
```

### Run frontend tests only
```bash
npm run frontend:test
```

### Watch mode (re-run on file changes)
```bash
npm run test:watch
```

### Run specific test file
```bash
# Backend
cd backend && npm test -- health.test.js

# Frontend
cd frontend && npm test -- App.test.tsx
```

### Coverage reports
```bash
npm run backend:test -- --coverage
npm run frontend:test -- --coverage
```

## Test Structure

### Backend (Jest)
- **Config**: `backend/jest.config.js`
- **Test files**: `backend/__tests__/**/*.test.js` or `**/*.spec.js`
- **Setup**: Jest is configured for Node.js environment
- **Utilities**: Supertest available for HTTP assertions

### Frontend (Vitest)
- **Config**: `frontend/vitest.config.ts`
- **Setup File**: `frontend/src/test/setup.ts`
- **Test files**: `frontend/src/**/*.test.tsx` or `frontend/src/**/*.spec.tsx`
- **Setup**: Vitest configured with jsdom for DOM testing
- **Libraries**: React Testing Library available for component testing

## Example Tests

### Backend Example
```javascript
// backend/__tests__/api.test.js
describe('API Health Check', () => {
  it('should return health status', () => {
    const response = { status: 'ok' };
    expect(response.status).toBe('ok');
  });
});
```

### Frontend Example
```typescript
// frontend/src/components/Alert.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Alert from './Alert';

describe('Alert Component', () => {
  it('should render alert message', () => {
    render(<Alert message="Test" />);
    expect(screen.getByText('Test')).toBeDefined();
  });
});
```

## Troubleshooting

### Tests not found
- Verify test files end with `.test.js`/`.test.tsx` or `.spec.js`/`.spec.tsx`
- Check jest.config.js and vitest.config.ts for testMatch patterns

### Module import errors
- Run `npm install` in both backend and frontend directories
- Check path aliases in vitest.config.ts

### Tests timeout
- Increase timeout in test file: `it('test', async () => {...}, 10000)`
- Check for unresolved promises

## CI/CD Integration

Add to your CI pipeline:
```bash
npm run install:all
npm test
```
