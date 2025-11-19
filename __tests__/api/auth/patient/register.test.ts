/**
 * @jest-environment node
 */

import { POST } from '@/app/api/auth/patient/register/route'
import { NextRequest } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

// Mock Prisma
jest.mock('@prisma/client', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  }
  return {
    PrismaClient: jest.fn(() => mockPrisma),
  }
})

// Mock bcryptjs
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
}))

describe('POST /api/auth/patient/register', () => {
  let mockPrisma: any
  let mockHash: jest.MockedFunction<typeof hash>

  beforeEach(() => {
    jest.clearAllMocks()
    mockPrisma = new PrismaClient()
    mockHash = hash as jest.MockedFunction<typeof hash>
  })

  it('should register a new patient successfully', async () => {
    const patientData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    }

    mockPrisma.user.findUnique.mockResolvedValue(null)
    mockHash.mockResolvedValue('hashedPassword123' as never)
    mockPrisma.user.create.mockResolvedValue({
      id: '1',
      ...patientData,
      password: 'hashedPassword123',
    })

    const req = new NextRequest('http://localhost:3000/api/auth/patient/register', {
      method: 'POST',
      body: JSON.stringify(patientData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(201)
    expect(data.message).toBe('Patient registered successfully')
    expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
      where: { email: patientData.email },
    })
    expect(mockHash).toHaveBeenCalledWith(patientData.password, 10)
  })

  it('should return 400 if required fields are missing', async () => {
    const req = new NextRequest('http://localhost:3000/api/auth/patient/register', {
      method: 'POST',
      body: JSON.stringify({ name: 'John Doe' }),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Missing required fields')
  })

  it('should return 400 if email already exists', async () => {
    const patientData = {
      name: 'John Doe',
      email: 'existing@example.com',
      password: 'password123',
    }

    mockPrisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'existing@example.com',
    })

    const req = new NextRequest('http://localhost:3000/api/auth/patient/register', {
      method: 'POST',
      body: JSON.stringify(patientData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Email already in use')
  })

  it('should return 500 on server error', async () => {
    const patientData = {
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
    }

    mockPrisma.user.findUnique.mockRejectedValue(new Error('Database error'))

    const req = new NextRequest('http://localhost:3000/api/auth/patient/register', {
      method: 'POST',
      body: JSON.stringify(patientData),
    })

    const response = await POST(req)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Internal server error')
  })
})

