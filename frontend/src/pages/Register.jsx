import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api/axios'

const Register = ({ setUser }) => {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    try {
      setLoading(true)
      setError(null)

      const res = await api.post('/users', form)

      // if you later auto-login on register, this is ready
      setUser?.(res.data.user)

      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create account')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen flex items-center justify-center bg-stone-100 px-4'>
      <div className='w-full max-w-md bg-white rounded-xl shadow-lg p-8'>
        {/* Header */}
        <div className='text-center mb-6'>
          <h1 className='text-2xl font-semibold text-gray-900'>
            Create an account
          </h1>
          <p className='text-sm text-gray-500 mt-1'>
            Join and start building your collection
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className='mb-4 rounded-md bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-600'>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Full name
            </label>
            <input
              type='text'
              name='name'
              value={form.name}
              onChange={handleChange}
              className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
              placeholder='John Doe'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Username
            </label>
            <input
              type='text'
              name='username'
              value={form.username}
              onChange={handleChange}
              className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
              placeholder='johndoe'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Email
            </label>
            <input
              type='email'
              name='email'
              value={form.email}
              onChange={handleChange}
              className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
              placeholder='john@example.com'
              required
            />
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-1'>
              Password
            </label>
            <input
              type='password'
              name='password'
              value={form.password}
              onChange={handleChange}
              className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
              placeholder='••••••••'
              required
            />
          </div>

          <button
            type='submit'
            disabled={loading}
            className='w-full mt-2 rounded-md bg-gray-900 text-white py-2 text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50'
          >
            {loading ? 'Creating account…' : 'Create Account'}
          </button>
        </form>

        {/* Footer */}
        <p className='mt-6 text-center text-sm text-gray-500'>
          Already have an account?{' '}
          <Link
            to='/login'
            className='font-medium text-gray-900 hover:underline'
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
