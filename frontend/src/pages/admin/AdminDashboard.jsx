import { Link } from 'react-router-dom'

const AdminDashboard = () => {
  return (
    <div className='min-h-screen bg-stone-100'>
      <div className='max-w-7xl mx-auto px-6 py-10'>
        <h1 className='text-2xl font-semibold text-gray-900'>
          Admin Dashboard
        </h1>

        <p className='text-sm text-gray-500 mt-1'>
          Manage application data and settings
        </p>

        <div className='grid grid-cols-1 sm:grid-cols-2 gap-6 mt-8'>
          {/* Perfumes */}
          <Link
            to='/admin-dashboard/perfumes'
            className='rounded-xl bg-white p-6 shadow-sm hover:shadow-lg transition'
          >
            <h2 className='text-lg font-medium text-gray-900'>Perfumes</h2>
            <p className='text-sm text-gray-500 mt-1'>
              Create, update, and delete perfumes
            </p>
          </Link>

          {/* Users (future) */}
          <div className='rounded-xl bg-white p-6 shadow-sm opacity-60 cursor-not-allowed'>
            <h2 className='text-lg font-medium text-gray-900'>Users</h2>
            <p className='text-sm text-gray-500 mt-1'>
              Manage user accounts (coming soon)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
