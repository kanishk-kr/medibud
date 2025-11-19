/**
 * @jest-environment node
 */

import { POST } from '@/app/api/auth/hospital/register/route'
import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'
import { z } from 'zod'

// Mock Prisma
jest.mock('@prisma/client', () => {
  const mockPrisma = {
    hospital: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  }
  return {
    PrismaClient: jest.fn(() => mockPrisma),
  }
})

// Mock bcrypt
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
}))

// Mock schema
jest.mock('@/app/lib/schema', () => ({
  registerSchema: {
    parse: jest.fn(),
  },
}))

describe('POST /api/auth/hospital/register', () => {
  let mockPrisma: any
  let mockHash: jest.MockedFunction<typeof bcrypt.hash>
  let registerSchema: any

  beforeEach(() => {
    jest.clearAllMocks()
    mockPrisma = new PrismaClient()
    mockHash = bcrypt.hash as jest.MockedFunction<typeof bcrypt.hash>
    registerSchema = require('@/app/lib/schema').registerSchema
  })

  it('should register a new hospital successfully', async () => {
    const hospitalData = {
      name: 'Test Hospital',
      address: '123 Main St, City, State',
      contactPerson: 'John Doe',
      phone: '1234567890',
      email: 'hospital@example.com',
      licenseNumber: 'LIC12345',
      password: 'password123',
      confirmPassword: 'password123',
      latitude: 40.7128,
      longitude: -74.0060,
    }

    registerSchema.parse.mockReturnValue(hospitalData)
    mockPrisma.hospital.findUnique.mockResolvedValue(null)
    mockHash.mockResolvedValue('hashedPassword123' as never)
    mockPrisma.hospital.create.mockResolvedValue({
      id: '1',
      ...hospitalData,
      password: 'hashedPassword123',
    })

    const req = new NextRequest('http://localhost:3000/api/auth/hospital/register', {
      method: 'POST',
      body: JSON.stringify(hospitalData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(201)
    expect(data.message).toBe('User created successfully')
    expect(registerSchema.parse).toHaveBeenCalledWith(hospitalData)
    expect(mockPrisma.hospital.findUnique).toHaveBeenCalledWith({
      where: { email: hospitalData.email },
    })
  })

  it('should return 400 if email already exists', async () => {
    const hospitalData = {
      name: 'Test Hospital',
      address: '123 Main St',
      contactPerson: 'John Doe',
      phone: '1234567890',
      email: 'existing@example.com',
      licenseNumber: 'LIC12345',
      password: 'password123',
      confirmPassword: 'password123',
      latitude: 40.7128,
      longitude: -74.0060,
    }

    registerSchema.parse.mockReturnValue(hospitalData)
    mockPrisma.hospital.findUnique.mockResolvedValue({
      id: '1',
      email: 'existing@example.com',
    })

    const req = new NextRequest('http://localhost:3000/api/auth/hospital/register', {
      method: 'POST',
      body: JSON.stringify(hospitalData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.message).toBe('User already exists')
  })

  it('should return 400 on validation error', async () => {
    const hospitalData = {
      name: 'AB', // Too short
      email: 'invalid-email',
    }

    const zodError = new z.ZodError([
      {
        path: ['name'],
        message: 'Name must be at least 3 characters',
        code: 'too_small',
      },
    ])

    registerSchema.parse.mockImplementation(() => {
      throw zodError
    })

    const req = new NextRequest('http://localhost:3000/api/auth/hospital/register', {
      method: 'POST',
      body: JSON.stringify(hospitalData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.message).toBeDefined()
  })

  it('should return 500 on server error', async () => {
    const hospitalData = {
      name: 'Test Hospital',
      address: '123 Main St',
      contactPerson: 'John Doe',
      phone: '1234567890',
      email: 'hospital@example.com',
      licenseNumber: 'LIC12345',
      password: 'password123',
      confirmPassword: 'password123',
      latitude: 40.7128,
      longitude: -74.0060,
    }

    registerSchema.parse.mockReturnValue(hospitalData)
    mockPrisma.hospital.findUnique.mockRejectedValue(new Error('Database error'))

    const req = new NextRequest('http://localhost:3000/api/auth/hospital/register', {
      method: 'POST',
      body: JSON.stringify(hospitalData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.message).toBe('Database error')
  })
})

