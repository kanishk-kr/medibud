import { registerSchema } from '@/app/lib/schema'

describe('registerSchema', () => {
  const validData = {
    name: 'Test Hospital',
    address: '123 Main Street, City, State, 12345',
    contactPerson: 'John Doe',
    phone: '1234567890',
    email: 'test@example.com',
    licenseNumber: 'LIC12345',
    password: 'password123',
    confirmPassword: 'password123',
    latitude: 40.7128,
    longitude: -74.0060,
  }

  it('should validate correct data', () => {
    expect(() => registerSchema.parse(validData)).not.toThrow()
  })

  it('should reject name shorter than 3 characters', () => {
    const invalidData = { ...validData, name: 'AB' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject address shorter than 10 characters', () => {
    const invalidData = { ...validData, address: 'Short' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject contact person shorter than 3 characters', () => {
    const invalidData = { ...validData, contactPerson: 'AB' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject phone shorter than 10 digits', () => {
    const invalidData = { ...validData, phone: '12345' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject invalid email', () => {
    const invalidData = { ...validData, email: 'invalid-email' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject license number shorter than 5 characters', () => {
    const invalidData = { ...validData, licenseNumber: 'LIC' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject password shorter than 6 characters', () => {
    const invalidData = { ...validData, password: 'pass', confirmPassword: 'pass' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject mismatched passwords', () => {
    const invalidData = { ...validData, password: 'password123', confirmPassword: 'different' }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject latitude outside valid range', () => {
    const invalidData = { ...validData, latitude: 100 }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should reject longitude outside valid range', () => {
    const invalidData = { ...validData, longitude: 200 }
    expect(() => registerSchema.parse(invalidData)).toThrow()
  })

  it('should accept valid latitude and longitude', () => {
    const data1 = { ...validData, latitude: -90, longitude: -180 }
    const data2 = { ...validData, latitude: 90, longitude: 180 }
    const data3 = { ...validData, latitude: 0, longitude: 0 }

    expect(() => registerSchema.parse(data1)).not.toThrow()
    expect(() => registerSchema.parse(data2)).not.toThrow()
    expect(() => registerSchema.parse(data3)).not.toThrow()
  })
})

