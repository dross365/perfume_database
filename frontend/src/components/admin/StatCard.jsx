const StatCard = ({ label, value }) => {
  return (
    <div className='rounded-lg border bg-white p-4 shadow-sm'>
      <p className='text-sm text-gray-500'>{label}</p>
      <p className='text-2xl font-semibold'>{value}</p>
    </div>
  )
}

export default StatCard
