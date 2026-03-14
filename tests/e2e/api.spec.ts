import { test, expect, APIRequestContext } from '@playwright/test'

/**
 * S NEW ROOF - API Tests
 * Testing all API endpoints
 */

test.describe('S NEW ROOF - API Endpoints', () => {
  test.describe('Dashboard API', () => {
    test('GET /api/dashboard should return dashboard data', async ({ request }) => {
      const response = await request.get('/api/dashboard')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('totalLeads')
      expect(data).toHaveProperty('leadsByStatus')
      expect(data).toHaveProperty('recentLeads')
      expect(data).toHaveProperty('totalLocations')
      expect(data).toHaveProperty('totalTemplates')
      expect(data).toHaveProperty('categoryStats')
      expect(data).toHaveProperty('monthlyGoals')
    })
  })

  test.describe('Categories API', () => {
    test('GET /api/categories should return categories', async ({ request }) => {
      const response = await request.get('/api/categories')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
    })

    test('Categories should have required fields', async ({ request }) => {
      const response = await request.get('/api/categories')
      const data = await response.json()
      
      if (data.length > 0) {
        const category = data[0]
        expect(category).toHaveProperty('id')
        expect(category).toHaveProperty('name')
        expect(category).toHaveProperty('priority')
        expect(category).toHaveProperty('color')
      }
    })
  })

  test.describe('Locations API', () => {
    test('GET /api/locations should return locations', async ({ request }) => {
      const response = await request.get('/api/locations')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
    })

    test('Locations should have ZIP codes', async ({ request }) => {
      const response = await request.get('/api/locations')
      const data = await response.json()
      
      if (data.length > 0) {
        const location = data[0]
        expect(location).toHaveProperty('id')
        expect(location).toHaveProperty('zipCode')
        expect(location).toHaveProperty('city')
        expect(location).toHaveProperty('area')
      }
    })
  })

  test.describe('Leads API', () => {
    test('GET /api/leads should return leads', async ({ request }) => {
      const response = await request.get('/api/leads')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
    })

    test('Leads should have required fields', async ({ request }) => {
      const response = await request.get('/api/leads')
      const data = await response.json()
      
      if (data.length > 0) {
        const lead = data[0]
        expect(lead).toHaveProperty('id')
        expect(lead).toHaveProperty('businessName')
        expect(lead).toHaveProperty('email')
        expect(lead).toHaveProperty('status')
        expect(lead).toHaveProperty('category')
      }
    })

    test('GET /api/leads with category filter', async ({ request }) => {
      // First get categories
      const catResponse = await request.get('/api/categories')
      const categories = await catResponse.json()
      
      if (categories.length > 0) {
        const response = await request.get(`/api/leads?categoryId=${categories[0].id}`)
        expect(response.status()).toBe(200)
        
        const data = await response.json()
        expect(Array.isArray(data)).toBe(true)
      }
    })

    test('GET /api/leads with status filter', async ({ request }) => {
      const response = await request.get('/api/leads?status=PENDING')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
      
      // All returned leads should have PENDING status
      data.forEach((lead: { status: string }) => {
        expect(lead.status).toBe('PENDING')
      })
    })
  })

  test.describe('Templates API', () => {
    test('GET /api/templates should return templates', async ({ request }) => {
      const response = await request.get('/api/templates')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
    })

    test('Templates should have required fields', async ({ request }) => {
      const response = await request.get('/api/templates')
      const data = await response.json()
      
      if (data.length > 0) {
        const template = data[0]
        expect(template).toHaveProperty('id')
        expect(template).toHaveProperty('name')
        expect(template).toHaveProperty('subject')
        expect(template).toHaveProperty('body')
      }
    })
  })

  test.describe('Goals API', () => {
    test('GET /api/goals should return goals', async ({ request }) => {
      const response = await request.get('/api/goals')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(Array.isArray(data)).toBe(true)
    })
  })

  test.describe('Download API', () => {
    test('GET /api/download?type=leads&format=csv should return CSV', async ({ request }) => {
      const response = await request.get('/api/download?type=leads&format=csv')
      expect(response.status()).toBe(200)
      
      const text = await response.text()
      expect(text).toContain('S NEW ROOF') // Branded header
    })

    test('GET /api/download?type=leads&format=json should return JSON', async ({ request }) => {
      const response = await request.get('/api/download?type=leads&format=json')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('_branding')
      expect(data).toHaveProperty('_metadata')
      expect(data).toHaveProperty('data')
      expect(data._branding.company).toBe('S NEW ROOF')
    })

    test('GET /api/download?type=locations&format=json should return locations', async ({ request }) => {
      const response = await request.get('/api/download?type=locations&format=json')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('_branding')
      expect(data).toHaveProperty('data')
    })

    test('GET /api/download?type=categories&format=json should return categories', async ({ request }) => {
      const response = await request.get('/api/download?type=categories&format=json')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('_branding')
      expect(data).toHaveProperty('data')
    })

    test('GET /api/download?type=leads&format=html should return HTML', async ({ request }) => {
      const response = await request.get('/api/download?type=leads&format=html')
      expect(response.status()).toBe(200)
      
      const html = await response.text()
      expect(html).toContain('S NEW ROOF')
      expect(html).toContain('<!DOCTYPE html>')
    })
  })

  test.describe('Instagram API', () => {
    test('GET /api/instagram should return API info', async ({ request }) => {
      const response = await request.get('/api/instagram')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('message')
      expect(data).toHaveProperty('actions')
    })

    test('GET /api/instagram?action=locations should return locations', async ({ request }) => {
      const response = await request.get('/api/instagram?action=locations')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('locations')
      expect(data).toHaveProperty('categories')
    })

    test('GET /api/instagram?action=stats should return stats', async ({ request }) => {
      const response = await request.get('/api/instagram?action=stats')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('totalZipCodes')
      expect(data).toHaveProperty('totalCities')
      expect(data).toHaveProperty('counties')
    })
  })

  test.describe('Apify Actor API', () => {
    test('GET /api/apify/actor should return API info', async ({ request }) => {
      const response = await request.get('/api/apify/actor')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('message')
      expect(data).toHaveProperty('actions')
      expect(data).toHaveProperty('sourceTypes')
    })
  })

  test.describe('AI API', () => {
    test('GET /api/ai should return AI info', async ({ request }) => {
      const response = await request.get('/api/ai')
      expect(response.status()).toBe(200)
      
      const data = await response.json()
      expect(data).toHaveProperty('message')
      expect(data).toHaveProperty('capabilities')
    })
  })
})

test.describe('S NEW ROOF - API Error Handling', () => {
  test('Invalid download type should return 400', async ({ request }) => {
    const response = await request.get('/api/download?type=invalid')
    expect(response.status()).toBe(400)
  })

  test('Invalid lead ID should return 404', async ({ request }) => {
    const response = await request.get('/api/leads/non-existent-id')
    expect(response.status()).toBe(404)
  })
})
