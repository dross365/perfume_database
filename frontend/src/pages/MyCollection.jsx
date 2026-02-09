import { useEffect, useState } from 'react'
import api from '../api/axios'
import PerfumeCard from '../components/PerfumeCard'

const MyCollection = ({ user }) => {
  const [perfumes, setPerfumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPerfumes = async () => {
      try {
        const res = await api.get('/collection')
        setPerfumes(res.data)
      } catch (err) {
        console.error(err)
        setError('Failed to load perfumes')
      } finally {
        setLoading(false)
      }
    }

    fetchPerfumes()
  }, [])

  if (loading) {
    return <p className='text-center mt-10'>Loading perfumes…</p>
  }

  if (error) {
    return <p className='text-center mt-10 text-red-500'>{error}</p>
  }

  if (!loading && perfumes.length === 0) {
    return (
      <div className='p-6 text-center'>
        <h2 className='text-xl font-semibold mb-2'>Your collection is empty</h2>
        <p className='text-gray-500'>Start adding perfumes to see them here.</p>
      </div>
    )
  }

  return (
    <div className='p-6'>
      <h1 className='text-2xl font-bold mb-6 text-center'>My Collection</h1>

      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
        {perfumes.map((perfume) => (
          <PerfumeCard
            key={perfume.id}
            perfume={perfume}
            user={user}
            inCollection
            setPerfumes={setPerfumes}
          />
        ))}
      </div>
    </div>
  )
}

export default MyCollection
