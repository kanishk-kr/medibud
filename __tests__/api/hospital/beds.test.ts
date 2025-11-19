/**
 * @jest-environment node
 */

import { GET, PUT } from '@/app/api/hospital/[hospitalId]/beds/route'
import { getServerSession } from 'next-auth'
import { prisma } from '@/app/lib/prisma'
import { authOptions } from '@/app/api/auth/options'

// Mock next-auth
jest.mock('next-auth', () => ({
  getServerSession: jest.fn(),
}))

// Mock Prisma
jest.mock('@/app/lib/prisma', () => ({
  prisma: {
    bed: {
      findUnique: jest.fn(),
      upsert: jest.fn(),
    },
  },
}))

// Mock auth options
jest.mock('@/app/api/auth/options', () => ({
  authOptions: {},
}))

describe('GET /api/hospital/[hospitalId]/beds', () => {
  let mockGetServerSession: jest.MockedFunction<typeof getServerSession>
  let mockFindUnique: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()
    mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>
    mockFindUnique = prisma.bed.findUnique as jest.Mock
  })

  it('should fetch bed information successfully', async () => {
    const mockSession = { user: { id: '1' } }
    const mockBed = {
      hospitalId: 1,
      icu: 10,
      general: 50,
      emergency: 5,
      maternity: 20,
      pediatric: 15,
    }

    mockGetServerSession.mockResolvedValue(mockSession as any)
    mockFindUnique.mockResolvedValue(mockBed)

    const req = new Request('http://localhost:3000/api/hospital/1/beds')
    const response = await GET(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({
      ICU: 10,
      General: 50,
      Emergency: 5,
      Maternity: 20,
      Pediatric: 15,
    })
    expect(mockFindUnique).toHaveBeenCalledWith({
      where: { hospitalId: 1 },
    })
  })

  it('should return 401 if not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null)

    const req = new Request('http://localhost:3000/api/hospital/1/beds')
    const response = await GET(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.message).toBe('Unauthorized')
  })

  it('should return 404 if bed information not found', async () => {
    const mockSession = { user: { id: '1' } }

    mockGetServerSession.mockResolvedValue(mockSession as any)
    mockFindUnique.mockResolvedValue(null)

    const req = new Request('http://localhost:3000/api/hospital/1/beds')
    const response = await GET(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(404)
    expect(data.message).toBe('Bed information not found')
  })

  it('should return 500 on server error', async () => {
    const mockSession = { user: { id: '1' } }

    mockGetServerSession.mockResolvedValue(mockSession as any)
    mockFindUnique.mockRejectedValue(new Error('Database error'))

    const req = new Request('http://localhost:3000/api/hospital/1/beds')
    const response = await GET(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.message).toBe('Internal server error')
  })
})

describe('PUT /api/hospital/[hospitalId]/beds', () => {
  let mockGetServerSession: jest.MockedFunction<typeof getServerSession>
  let mockUpsert: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()
    mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>
    mockUpsert = prisma.bed.upsert as jest.Mock
  })

  it('should update bed information successfully', async () => {
    const mockSession = { user: { id: '1' } }
    const bedData = {
      ICU: 15,
      General: 60,
      Emergency: 8,
      Maternity: 25,
      Pediatric: 20,
    }
    const mockBed = {
      hospitalId: 1,
      icu: 15,
      general: 60,
      emergency: 8,
      maternity: 25,
      pediatric: 20,
    }

    mockGetServerSession.mockResolvedValue(mockSession as any)
    mockUpsert.mockResolvedValue(mockBed)

    const req = new Request('http://localhost:3000/api/hospital/1/beds', {
      method: 'PUT',
      body: JSON.stringify(bedData),
    })

    const response = await PUT(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual(bedData)
    expect(mockUpsert).toHaveBeenCalled()
  })

  it('should return 401 if not authenticated', async () => {
    mockGetServerSession.mockResolvedValue(null)

    const req = new Request('http://localhost:3000/api/hospital/1/beds', {
      method: 'PUT',
      body: JSON.stringify({
        ICU: 10,
        General: 50,
        Emergency: 5,
        Maternity: 20,
        Pediatric: 15,
      }),
    })

    const response = await PUT(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(401)
    expect(data.message).toBe('Unauthorized')
  })

  it('should return 400 for invalid bed counts', async () => {
    const mockSession = { user: { id: '1' } }

    mockGetServerSession.mockResolvedValue(mockSession as any)

    const req = new Request('http://localhost:3000/api/hospital/1/beds', {
      method: 'PUT',
      body: JSON.stringify({
        ICU: -5, // Invalid negative value
        General: 50,
        Emergency: 5,
        Maternity: 20,
        Pediatric: 15,
      }),
    })

    const response = await PUT(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.message).toBe('Invalid bed counts')
  })

  it('should return 400 for non-number bed counts', async () => {
    const mockSession = { user: { id: '1' } }

    mockGetServerSession.mockResolvedValue(mockSession as any)

    const req = new Request('http://localhost:3000/api/hospital/1/beds', {
      method: 'PUT',
      body: JSON.stringify({
        ICU: 'invalid',
        General: 50,
        Emergency: 5,
        Maternity: 20,
        Pediatric: 15,
      }),
    })

    const response = await PUT(req, { params: { hospitalId: '1' } })
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.message).toBe('Invalid bed counts')
  })
})

