import userReducer, { setUser, setToken, clearAuth, setError } from '@/app/redux/slices/userSlice'

describe('userSlice', () => {
  const initialState = {
    user: {
      name: '',
      email: '',
      password: '',
    },
    token: '',
    error: null,
  }

  it('should return the initial state', () => {
    expect(userReducer(undefined, { type: 'unknown' })).toEqual(initialState)
  })

  it('should handle setUser', () => {
    const user = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    }

    const actual = userReducer(initialState, setUser(user))
    expect(actual.user).toEqual(user)
    expect(actual.error).toBeNull()
  })

  it('should handle setUser with error', () => {
    const user = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      error: 'Login failed',
    }

    const actual = userReducer(initialState, setUser(user))
    expect(actual.user).toEqual(user)
    expect(actual.error).toBe('Login failed')
  })

  it('should handle setToken', () => {
    const token = 'test-token-123'
    const actual = userReducer(initialState, setToken(token))
    expect(actual.token).toBe(token)
  })

  it('should handle clearAuth', () => {
    const state = {
      user: {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      },
      token: 'test-token',
      error: 'Some error',
    }

    const actual = userReducer(state, clearAuth())
    expect(actual).toEqual(initialState)
  })

  it('should handle setError', () => {
    const error = 'Registration failed'
    const actual = userReducer(initialState, setError(error))
    expect(actual.error).toBe(error)
  })

  it('should handle setError with null', () => {
    const state = {
      ...initialState,
      error: 'Previous error',
    }

    const actual = userReducer(state, setError(null))
    expect(actual.error).toBeNull()
  })
})

