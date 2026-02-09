import PerfumeCard from '../components/PerfumeCard'

const PerfumeGrid = ({
  user,
  perfumes,
  collection,
  setCollection,
  perfumesLoading,
  collectionLoading,
  perfumesError,
}) => {
  if (perfumesLoading || collectionLoading) {
    return <p className='text-center mt-10'>Loading perfumes…</p>
  }

  if (perfumesError) {
    return <p className='text-center mt-10 text-red-500'>{perfumesError}</p>
  }

  const collectionIds = (collection || []).map((p) => p.id)

  return (
    <div className='p-6'>
      <h1 className='text-2xl font-bold mb-6 text-center'>Featured Perfumes</h1>

      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
        {perfumes.map((perfume) => (
          <PerfumeCard
            key={perfume.id}
            perfume={perfume}
            user={user}
            inCollection={collectionIds.includes(perfume.id)}
            setPerfumes={setCollection}
          />
        ))}
      </div>
    </div>
  )
}

export default PerfumeGrid
