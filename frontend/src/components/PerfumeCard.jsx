import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'

const imageBaseUrl = (api.defaults.baseURL || 'http://localhost:3000').replace(
  /\/api\/?$/,
  ''
)

const PerfumeCard = ({ perfume, user, inCollection, setPerfumes }) => {
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const isInactive = !perfume.is_active

  const handleRemoveFromCollection = async () => {
    try {
      setLoading(true)
      await api.delete(`/collection/${perfume.id}`)
      setPerfumes((prev) => prev.filter((p) => p.id !== perfume.id))
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCollection = async () => {
    if (!user) {
      navigate('/login')
      return
    }

    try {
      setLoading(true)
      await api.post(`/collection/${perfume.id}`)

      // If parent passed setPerfumes, update optimistically
      setPerfumes?.((prev) => [...prev, perfume])
    } catch (err) {
      console.error(err)
      alert('Failed to add perfume to collection')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className={`group relative cursor-pointer rounded-xl bg-white shadow-sm transition
        ${isInactive ? 'opacity-60 grayscale' : 'hover:shadow-lg'}
      `}
      onClick={() => navigate(`/${perfume.id}`)}
    >
      {/* Inactive badge */}
      {isInactive && (
        <div className='absolute top-3 right-3 group'>
          <span className='text-xs px-2 py-1 rounded bg-gray-200 text-gray-600'>
            Inactive
          </span>

          {/* Tooltip */}
          <div className='absolute right-0 mt-2 w-48 text-xs text-gray-700 bg-white border rounded-md shadow-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition pointer-events-none'>
            This perfume is no longer available, but remains in your collection.
          </div>
        </div>
      )}

      {/* Image */}
      <div className='h-56 bg-stone-50 flex items-center justify-center'>
        <img
          src={
            perfume.image_url
              ? `${imageBaseUrl}/uploads/${perfume.image_url}`
              : ''
          }
          alt={perfume.name}
          className='max-h-full max-w-full object-contain rounded-lg transition-transform duration-200 group-hover:scale-105'
        />
      </div>

      {/* Content */}
      <div className='p-4 text-center space-y-1'>
        <h3 className='text-base font-semibold text-gray-900'>
          {perfume.name}
        </h3>

        <p className='text-sm text-gray-500'>{perfume.brand}</p>

        {/* Actions */}
        {inCollection ? (
          <button
            onClick={(e) => { e.stopPropagation(); handleRemoveFromCollection(); }}
            disabled={loading}
            className='mt-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition disabled:opacity-50 hover:cursor-pointer'
          >
            {loading ? 'Removing…' : 'Remove from collection'}
          </button>
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); handleAddToCollection(); }}
            disabled={loading || isInactive}
            className={`mt-4 w-full rounded-md px-3 py-2 text-sm font-medium transition hover:cursor-pointer
                        ${
                          isInactive
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-gray-900 text-white hover:bg-gray-800'
                        }
                      `}
            title={
              isInactive
                ? 'This perfume is no longer available'
                : 'Add to your collection'
            }
          >
            {loading ? 'Adding…' : 'Add to collection'}
          </button>
        )}
      </div>
    </div>
  )
}

export default PerfumeCard
