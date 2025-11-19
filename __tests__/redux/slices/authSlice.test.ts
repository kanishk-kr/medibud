import authReducer, { setUser, setToken, clearAuth, setError } from '@/app/redux/slices/authSlice'

describe('authSlice', () => {
  const initialState = {
    user: {
      name: '',
      address: '',
      contactPerson: '',
      phone: '',
      email: '',
      licenseNumber: '',
      password: '',
    },
    token: '',
    error: null,
  }

  it('should return the initial state', () => {
    expect(authReducer(undefined, { type: 'unknown' })).toEqual(initialState)
  })

  it('should handle setUser', () => {
    const user = {
      name: 'Test Hospital',
      address: '123 Main St',
      contactPerson: 'John Doe',
      phone: '1234567890',
      email: 'test@example.com',
      licenseNumber: 'LIC12345',
      password: 'password123',
    }

    const actual = authReducer(initialState, setUser(user))
    expect(actual.user).toEqual(user)
    expect(actual.error).toBeNull()
  })

  it('should handle setUser with error', () => {
    const user = {
      name: 'Test Hospital',
      address: '123 Main St',
      contactPerson: 'John Doe',
      phone: '1234567890',
      email: 'test@example.com',
      licenseNumber: 'LIC12345',
      password: 'password123',
      error: 'Some error',
    }

    const actual = authReducer(initialState, setUser(user))
    expect(actual.user).toEqual(user)
    expect(actual.error).toBe('Some error')
  })

  it('should handle setToken', () => {
    const token = 'test-token-123'
    const actual = authReducer(initialState, setToken(token))
    expect(actual.token).toBe(token)
  })

  it('should handle clearAuth', () => {
    const state = {
      user: {
        name: 'Test Hospital',
        address: '123 Main St',
        contactPerson: 'John Doe',
        phone: '1234567890',
        email: 'test@example.com',
        licenseNumber: 'LIC12345',
        password: 'password123',
      },
      token: 'test-token',
      error: 'Some error',
    }

    const actual = authReducer(state, clearAuth())
    expect(actual).toEqual(initialState)
  })

  it('should handle setError', () => {
    const error = 'Authentication failed'
    const actual = authReducer(initialState, setError(error))
    expect(actual.error).toBe(error)
  })

  it('should handle setError with null', () => {
    const state = {
      ...initialState,
      error: 'Previous error',
    }

    const actual = authReducer(state, setError(null))
    expect(actual.error).toBeNull()
  })
})

