# Test Suite Documentation

This directory contains comprehensive test files for the Parallel Medicare application.

## Test Structure

```
__tests__/
├── api/                    # API route tests
│   ├── auth/               # Authentication endpoints
│   ├── community/          # Community features
│   └── hospital/           # Hospital endpoints
├── components/             # React component tests
├── lib/                    # Utility and schema tests
└── redux/                  # Redux slice tests
    └── slices/
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in watch mode (for development)
```bash
npm run test:watch
```

### Run tests with coverage report
```bash
npm run test:coverage
```

### Run a specific test file
```bash
npm test -- __tests__/lib/utils.test.ts
```

### Run tests matching a pattern
```bash
npm test -- --testNamePattern="authSlice"
```

## Test Coverage

The test suite covers:

- **API Routes**: Authentication, hospital management, community features
- **Redux Slices**: State management for auth and user data
- **Components**: UI components with user interactions
- **Utilities**: Helper functions, token generation, date formatting
- **Schemas**: Zod validation schemas

## Writing New Tests

When adding new features, follow these guidelines:

1. **Test file naming**: Use `.test.ts` or `.test.tsx` extension
2. **Test structure**: Use `describe` blocks for grouping related tests
3. **Mocking**: Mock external dependencies (Prisma, Firebase, Next.js modules)
4. **Assertions**: Use descriptive test names and clear assertions
5. **Coverage**: Aim for high coverage of critical paths

## Example Test Structure

```typescript
import { functionToTest } from '@/path/to/module'

describe('functionToTest', () => {
  beforeEach(() => {
    // Setup before each test
  })

  it('should handle success case', () => {
    // Test implementation
  })

  it('should handle error case', () => {
    // Test implementation
  })
})
```

## Mocking Guidelines

- **Prisma**: Mock PrismaClient and its methods
- **Next.js**: Mock next/navigation, next/image, next/link
- **Firebase**: Mock Firebase Admin SDK
- **External APIs**: Mock axios or fetch calls
- **Environment Variables**: Set in jest.setup.js

## Continuous Integration

Tests should pass before merging code. The CI pipeline will:
1. Run all tests
2. Check test coverage thresholds
3. Fail if tests don't pass

