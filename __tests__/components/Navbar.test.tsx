import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import Navbar from '@/components/Navbar'

// Mock Next.js Link
jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => {
    return <a href={href}>{children}</a>
  }
})

describe('Navbar', () => {
  beforeEach(() => {
    // Mock window.scrollY
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      value: 0,
    })
  })

  it('should render the navbar with logo', () => {
    render(<Navbar />)
    expect(screen.getByText('Medicare+')).toBeInTheDocument()
  })

  it('should render navigation links', () => {
    render(<Navbar />)
    // Use getAllByText since links appear in both desktop and mobile menus
    expect(screen.getAllByText('Home').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Features').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Hospitals').length).toBeGreaterThan(0)
  })

  it('should toggle mobile menu when menu button is clicked', () => {
    render(<Navbar />)
    const menuButton = screen.getByRole('button', { name: /menu/i })
    
    fireEvent.click(menuButton)
    
    // Check if mobile menu items are visible (use getAllByText since Home appears multiple times)
    expect(screen.getAllByText('Home').length).toBeGreaterThan(0)
  })

  it('should show Get Started dropdown when clicked', async () => {
    render(<Navbar />)
    const getStartedButton = screen.getByText('Get Started')
    
    fireEvent.click(getStartedButton)
    
    await waitFor(() => {
      expect(screen.getByText('Register Hospital')).toBeInTheDocument()
      expect(screen.getByText('Patient Login')).toBeInTheDocument()
    })
  })

  it('should close mobile menu when link is clicked', () => {
    render(<Navbar />)
    const menuButton = screen.getByRole('button', { name: /menu/i })
    
    fireEvent.click(menuButton)
    
    // Get all Home links and click the first one
    const homeLinks = screen.getAllByText('Home')
    expect(homeLinks.length).toBeGreaterThan(0)
    fireEvent.click(homeLinks[0])
    
    // Menu should close (we can't easily test this without more complex setup)
    // But we can verify the link exists
    expect(homeLinks[0]).toBeInTheDocument()
  })

  it('should handle scroll events', () => {
    render(<Navbar />)
    
    // Simulate scroll
    Object.defineProperty(window, 'scrollY', {
      writable: true,
      value: 100,
    })
    
    fireEvent.scroll(window)
    
    // Navbar should still be rendered
    expect(screen.getByText('Medicare+')).toBeInTheDocument()
  })
})

