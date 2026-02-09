import api from '../../api/axios'
import { useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'

const imageBaseUrl = (api.defaults.baseURL || 'http://localhost:3000').replace(
  /\/api\/?$/,
  ''
)

const AdminPerfumeCard = ({ perfume, setPerfumes }) => {
  const navigate = useNavigate()
  const [showConfirm, setShowConfirm] = useState(false)

  const handleEdit = () => {
    navigate(`/admin-dashboard/perfumes/update/${perfume.id}`)
  }

  useEffect(() => {
    if (!showConfirm) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowConfirm(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showConfirm])

  const handleDelete = async () => {
    try {
      await api.delete(`/admin/perfumes/${perfume.id}`)
      setPerfumes((prev) => prev.filter((p) => p.id !== perfume.id))
      setShowConfirm(false)
    } catch (err) {
      console.error(err)
      alert('Failed to delete perfume')
    }
  }

  const handleActiveChange = async () => {
    try {
      const res = await api.patch(`/admin/perfumes/${perfume.id}/active`, {
        is_active: !perfume.is_active,
      })

      setPerfumes((prev) =>
        prev.map((p) =>
          p.id === perfume.id ? { ...p, is_active: res.data.is_active } : p
        )
      )
    } catch (err) {
      console.error(err)
      alert('Failed to update perfume status')
    }
  }

  return (
    <div className='rounded-lg border bg-white shadow-sm overflow-hidden'>
      <div className='h-56 bg-stone-50 flex items-center justify-center'>
        <img
          src={
            perfume.image_url
              ? `${imageBaseUrl}/uploads/${perfume.image_url}`
              : ''
          }
          alt={perfume.name}
          className='max-h-full max-w-full object-contain rounded-lg transition group-hover:scale-105'
        />
      </div>

      <div className='p-4 space-y-2'>
        <div className='flex justify-between'>
          <h3 className='font-medium'>{perfume.name}</h3>
          <span
            className={`text-xs px-2 py-1 rounded cursor-pointer select-none ${
              perfume.is_active
                ? 'bg-green-100 text-green-700'
                : 'bg-gray-100 text-gray-500'
            }`}
            onClick={handleActiveChange}
          >
            {perfume.is_active ? 'Active' : 'Inactive'}
          </span>
        </div>

        <p className='text-sm text-gray-500'>{perfume.brand}</p>
        <p className='font-semibold'>${perfume.price}</p>

        <div className='flex gap-2 pt-2'>
          <button
            onClick={() =>
              navigate(`/admin-dashboard/perfumes/update/${perfume.id}`)
            }
            className='btn-secondary w-full px-4 py-2 border border-transparent transition-all duration-200 ease-out hover:rounded-full hover:border-gray-900 hover:shadow-md hover:-translate-y-0.5 hover:cursor-pointer'
          >
            Edit
          </button>
          <button onClick={() => setShowConfirm(true)} className='w-full px-4 py-2 bg-red-600 text-white rounded-full border border-transparent transition-all duration-200 ease-out hover:rounded-full hover:border-red-700 hover:shadow-md hover:-translate-y-0.5 hover:bg-red-700 hover:cursor-pointer'>
            Delete
          </button>
        </div>
      </div>

      {showConfirm && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4' onClick={() => setShowConfirm(false)}>
          <div className='w-full max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-xl' onClick={(e) => e.stopPropagation()}>
            <h3 className='text-lg font-semibold text-stone-900'>
              Delete perfume?
            </h3>
            <p className='mt-2 text-sm text-stone-600'>
              This will permanently remove <span className='font-medium'>{perfume.name}</span> from the database.
              This action cannot be undone.
            </p>
            <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end'>
              <button
                type='button'
                onClick={() => setShowConfirm(false)}
                className='rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-50'
              >
                Cancel
              </button>
              <button
                type='button'
                onClick={handleDelete}
                className='rounded-full bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700'
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminPerfumeCard
