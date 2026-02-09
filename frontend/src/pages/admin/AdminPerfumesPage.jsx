import { useEffect, useMemo, useState } from 'react'
import api from '../../api/axios'
import AdminPerfumesHeader from '../../components/admin/AdminPerfumesHeader'
import PerfumeStats from '../../components/admin/PerfumeStats'
import AdminPerfumeGrid from '../../components/admin/AdminPerfumeGrid'

const AdminPerfumesPage = () => {
  const [perfumes, setPerfumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  useEffect(() => {
    const fetchPerfumes = async () => {
      try {
        const res = await api.get('/admin/perfumes')
        setPerfumes(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchPerfumes()
  }, [])

  const filteredPerfumes = useMemo(() => {
    const term = query.trim().toLowerCase()

    return perfumes.filter((perfume) => {
      const matchesStatus =
        status === 'all' ||
        (status === 'active' && perfume.is_active) ||
        (status === 'inactive' && !perfume.is_active)

      if (!matchesStatus) return false

      if (!term) return true

      const name = (perfume.name || '').toLowerCase()
      const brand = (perfume.brand || '').toLowerCase()
      const description = (perfume.description || '').toLowerCase()
      const notes = [
        ...(Array.isArray(perfume.top_notes) ? perfume.top_notes : []),
        ...(Array.isArray(perfume.middle_notes) ? perfume.middle_notes : []),
        ...(Array.isArray(perfume.base_notes) ? perfume.base_notes : []),
      ]
        .join(' ')
        .toLowerCase()

      return (
        name.includes(term) ||
        brand.includes(term) ||
        description.includes(term) ||
        notes.includes(term)
      )
    })
  }, [perfumes, query, status])

  if (loading) return <p className='p-6'>Loading perfumes…</p>

  return (
    <div className='p-6 space-y-6'>
      <AdminPerfumesHeader />

      <div className='rounded-2xl border border-stone-200 bg-white p-4 shadow-sm'>
        <form
          onSubmit={(e) => e.preventDefault()}
          className='flex flex-col gap-3 md:flex-row md:items-center'
        >
          <div className='flex-1'>
            <label className='sr-only' htmlFor='admin-perfume-search'>
              Search perfumes
            </label>
            <input
              id='admin-perfume-search'
              type='search'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search by name, brand, or notes...'
              className='w-full rounded-full border border-stone-200 bg-stone-50 px-5 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-300'
            />
          </div>
          <div className='flex items-center gap-3'>
            <div className='text-sm text-stone-500'>
              {filteredPerfumes.length} result
              {filteredPerfumes.length === 1 ? '' : 's'}
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className='rounded-full border border-stone-200 bg-white px-4 py-2 text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-stone-300'
            >
              <option value='all'>All</option>
              <option value='active'>Active</option>
              <option value='inactive'>Inactive</option>
            </select>
          </div>
        </form>
      </div>

      <PerfumeStats perfumes={filteredPerfumes} />
      <AdminPerfumeGrid perfumes={filteredPerfumes} setPerfumes={setPerfumes} />
    </div>
  )
}

export default AdminPerfumesPage
