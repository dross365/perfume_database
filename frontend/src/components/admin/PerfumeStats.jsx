import StatCard from './StatCard'

const PerfumeStats = ({ perfumes }) => {
  const total = perfumes.length
  const active = perfumes.filter((p) => p.is_active).length
  const inactive = total - active

  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
      <StatCard label='Total Perfumes' value={total} />
      <StatCard label='Active' value={active} />
      <StatCard label='Inactive' value={inactive} />
    </div>
  )
}

export default PerfumeStats
