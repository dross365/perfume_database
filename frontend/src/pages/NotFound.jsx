import { Link } from 'react-router-dom'

const NotFound = () => {
  return (
    <div className='min-h-screen flex items-center justify-center bg-stone-100 px-4'>
      <div className='w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-center'>
        <h1 className='text-5xl font-semibold text-gray-900'>404</h1>

        <p className='mt-3 text-lg font-medium text-gray-700'>Page not found</p>

        <p className='mt-2 text-sm text-gray-500'>
          The page you’re looking for doesn’t exist or was moved.
        </p>

        <Link
          to='/'
          className='inline-block mt-6 px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition'
        >
          Go back home
        </Link>
      </div>
    </div>
  )
}

export default NotFound
