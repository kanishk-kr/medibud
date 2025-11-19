/**
 * @jest-environment node
 */

// Mock Firebase Admin before importing the route
jest.mock('@/lib/firebaseadmin', () => ({
  db: {
    collection: jest.fn(),
  },
}))

import { GET } from '@/app/api/community/route'
import { db } from '@/lib/firebaseadmin'

describe('GET /api/community', () => {
  let mockCollection: any
  let mockOrderBy: any
  let mockGet: any

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockGet = jest.fn()
    mockOrderBy = jest.fn().mockReturnValue({ get: mockGet })
    mockCollection = jest.fn().mockReturnValue({ orderBy: mockOrderBy })
    
    ;(db.collection as jest.Mock) = mockCollection
  })

  it('should fetch community requests successfully', async () => {
    const mockDocs = [
      {
        id: '1',
        data: () => ({
          title: 'Test Request 1',
          description: 'Description 1',
          createdAt: new Date(),
        }),
      },
      {
        id: '2',
        data: () => ({
          title: 'Test Request 2',
          description: 'Description 2',
          createdAt: new Date(),
        }),
      },
    ]

    mockGet.mockResolvedValue({
      docs: mockDocs,
    })

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(Array.isArray(data)).toBe(true)
    expect(data).toHaveLength(2)
    expect(data[0]).toHaveProperty('id', '1')
    expect(data[0]).toHaveProperty('title', 'Test Request 1')
    expect(mockCollection).toHaveBeenCalledWith('requests')
    expect(mockOrderBy).toHaveBeenCalledWith('createdAt', 'desc')
  })

  it('should return empty array when no requests exist', async () => {
    mockGet.mockResolvedValue({
      docs: [],
    })

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(Array.isArray(data)).toBe(true)
    expect(data).toHaveLength(0)
  })

  it('should return 500 on error', async () => {
    mockGet.mockRejectedValue(new Error('Firebase error'))

    const response = await GET()
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Failed to fetch requests')
  })
})

