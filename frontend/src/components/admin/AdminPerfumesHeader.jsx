import { Link } from 'react-router-dom'

const AdminPerfumesHeader = () => {
  const handlePerfumeAdd = () => {}

  return (
    <div className='flex justify-between items-center'>
      <div>
        <h1 className='text-2xl font-bold'>Perfumes</h1>
        <p className='text-gray-500 text-sm'>Manage your catalog</p>
      </div>
      <Link to='/admin-dashboard/perfumes/add'>
        <button className='btn-primary hover:cursor-pointer'>
          + Add Perfume
        </button>
      </Link>
    </div>
  )
}

export default AdminPerfumesHeader
