const PerfumeFilters = () => {
  return (
    <div className='flex gap-4'>
      <input
        placeholder='Search perfumes...'
        className='input w-full max-w-sm'
      />

      <select className='input'>
        <option>All</option>
        <option>Active</option>
        <option>Inactive</option>
      </select>
    </div>
  )
}

export default PerfumeFilters
