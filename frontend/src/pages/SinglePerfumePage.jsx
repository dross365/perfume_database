import { useParams } from 'react-router-dom'
import BigPerfumeCard from '../components/BigPerfumeCard'

const SinglePerfumePage = ({ perfumes }) => {
  const { perfumeId } = useParams()

  const perfume = perfumes.find(
    (perfume) => String(perfume.id) === String(perfumeId)
  )

  if (!perfume) {
    return (
      <div className='min-h-screen bg-stone-100 px-6 py-16'>
        <div className='mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-600'>
          Perfume not found
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-stone-100 px-6 py-12'>
      <div className='mx-auto max-w-5xl'>
        <BigPerfumeCard perfume={perfume} />
      </div>
    </div>
  )
}

export default SinglePerfumePage
