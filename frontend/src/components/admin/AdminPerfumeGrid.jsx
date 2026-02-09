import AdminPerfumeCard from './AdminPerfumeCard'

const AdminPerfumeGrid = ({ perfumes, setPerfumes }) => {
  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
      {perfumes.map((perfume) => (
        <AdminPerfumeCard
          key={perfume.id}
          perfume={perfume}
          setPerfumes={setPerfumes}
        />
      ))}
    </div>
  )
}

export default AdminPerfumeGrid
