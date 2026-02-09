import { Link } from 'react-router-dom'
import api from '../api/axios'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'

const Navbar = ({ user, setUser }) => {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const menuRef = useRef(null)

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
      setUser(null)
      navigate('/')
      if (open) {
        setOpen(false)
      }
    } catch (err) {
      console.error('Logout failed', err.message)
    }
  }

  const firstName = user?.name?.split(' ')[0]

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <nav className='sticky top-0 z-50 bg-white/80 backdrop-blur border-b'>
      <div className='max-w-7xl mx-auto h-[64px] px-6 flex items-center justify-between'>
        {/* Logo / Brand */}
        <Link
          to='/'
          className='text-lg font-semibold tracking-wide text-gray-900 hover:text-gray-700'
        >
          Fragrantica<span className='text-gray-400'>Remake</span>
        </Link>

        {/* Actions */}
        <div className='flex items-center gap-3'>
          {!user ? (
            <>
              <Link
                to='/login'
                className='px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 transition'
              >
                Login
              </Link>

              <Link
                to='/register'
                className='px-4 py-2 text-sm font-medium rounded-md bg-gray-900 text-white hover:bg-gray-800 transition'
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <span className='hidden sm:block text-sm text-gray-600 gap-4'>
                Hello, <span className='font-medium'>{firstName}</span>
              </span>
              <div ref={menuRef} className='relative'>
                {/* Hamburger */}
                <button
                  onClick={() => setOpen((prev) => !prev)}
                  className='relative w-8 h-8 flex items-center justify-center hover:cursor-pointer'
                  aria-label='Menu'
                >
                  <span
                    className={`absolute h-[2px] w-6 bg-gray-900 transition-transform duration-300 ${
                      open ? 'rotate-45' : '-translate-y-2'
                    }`}
                  />
                  <span
                    className={`absolute h-[2px] w-6 bg-gray-900 transition-opacity duration-200 ${
                      open ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                  <span
                    className={`absolute h-[2px] w-6 bg-gray-900 transition-transform duration-300 ${
                      open ? '-rotate-45' : 'translate-y-2'
                    }`}
                  />
                </button>
                {/* Dropdown */}
                {open && (
                  <div className='absolute right-6 mt-2 w-48 rounded-lg bg-white shadow-lg border p-2'>
                    <div className='flex flex-col text-sm'>
                      <>
                        <Link
                          to='/'
                          className='px-3 py-2 hover:bg-gray-100 rounded'
                          onClick={() => setOpen(false)}
                        >
                          Home
                        </Link>

                        <Link
                          to='/my-collection'
                          className='px-3 py-2 hover:bg-gray-100 rounded'
                          onClick={() => setOpen(false)}
                        >
                          My Collection
                        </Link>

                        {user.role === 'admin' && (
                          <Link
                            to='/admin-dashboard'
                            className='px-3 py-2 hover:bg-gray-100 rounded font-medium'
                            onClick={() => setOpen(false)}
                          >
                            Admin Dashboard
                          </Link>
                        )}

                        <button
                          onClick={handleLogout}
                          className='text-left px-3 py-2 hover:bg-gray-100 rounded'
                        >
                          Logout
                        </button>
                      </>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
