import { generateToken, verifyToken, cn, formatDate, debounce, capitalize } from '@/app/lib/utils'
import jwt from 'jsonwebtoken'

// Mock jsonwebtoken
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
  verify: jest.fn(),
}))

describe('utils', () => {
  describe('generateToken', () => {
    it('should generate a JWT token', () => {
      const payload = { userId: '123', email: 'test@example.com' }
      const mockToken = 'mock-token'

      ;(jwt.sign as jest.Mock).mockReturnValue(mockToken)

      const result = generateToken(payload)

      expect(result).toBe(mockToken)
      expect(jwt.sign).toHaveBeenCalledWith(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: '7d' }
      )
    })
  })

  describe('verifyToken', () => {
    it('should verify a JWT token', () => {
      const token = 'mock-token'
      const mockPayload = { userId: '123', email: 'test@example.com' }

      ;(jwt.verify as jest.Mock).mockReturnValue(mockPayload)

      const result = verifyToken(token)

      expect(result).toEqual(mockPayload)
      expect(jwt.verify).toHaveBeenCalledWith(token, process.env.JWT_SECRET)
    })
  })

  describe('cn', () => {
    it('should merge class names', () => {
      expect(cn('foo', 'bar')).toBe('foo bar')
      expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz')
      expect(cn({ foo: true, bar: false })).toBe('foo')
    })

    it('should handle tailwind merge conflicts', () => {
      expect(cn('p-2', 'p-4')).toBe('p-4')
    })
  })

  describe('formatDate', () => {
    it('should format a date string', () => {
      const dateString = '2025-01-15'
      const formatted = formatDate(dateString)
      expect(formatted).toMatch(/Jan.*2025/)
    })

    it('should format a Date object', () => {
      const date = new Date('2025-01-15')
      const formatted = formatDate(date)
      expect(formatted).toMatch(/Jan.*2025/)
    })
  })

  describe('debounce', () => {
    jest.useFakeTimers()

    it('should debounce function calls', () => {
      const mockFn = jest.fn()
      const debouncedFn = debounce(mockFn, 100)

      debouncedFn('arg1')
      debouncedFn('arg2')
      debouncedFn('arg3')

      expect(mockFn).not.toHaveBeenCalled()

      jest.advanceTimersByTime(100)

      expect(mockFn).toHaveBeenCalledTimes(1)
      expect(mockFn).toHaveBeenCalledWith('arg3')
    })

    it('should reset timer on new calls', () => {
      const mockFn = jest.fn()
      const debouncedFn = debounce(mockFn, 100)

      debouncedFn('arg1')
      jest.advanceTimersByTime(50)
      debouncedFn('arg2')
      jest.advanceTimersByTime(50)

      expect(mockFn).not.toHaveBeenCalled()

      jest.advanceTimersByTime(50)

      expect(mockFn).toHaveBeenCalledTimes(1)
      expect(mockFn).toHaveBeenCalledWith('arg2')
    })

    afterEach(() => {
      jest.clearAllTimers()
    })
  })

  describe('capitalize', () => {
    it('should capitalize the first letter', () => {
      expect(capitalize('hello')).toBe('Hello')
      expect(capitalize('world')).toBe('World')
    })

    it('should handle empty string', () => {
      expect(capitalize('')).toBe('')
    })

    it('should handle single character', () => {
      expect(capitalize('a')).toBe('A')
    })
  })
})

