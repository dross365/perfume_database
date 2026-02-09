import { Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import PerfumeGrid from './PerfumeGrid'

const Home = ({ user, perfumes, collection, setCollection, perfumesLoading, collectionLoading, perfumesError }) => {
  const [query, setQuery] = useState('')

  const filteredPerfumes = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return perfumes

    return perfumes.filter((perfume) => {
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
  }, [perfumes, query])

  if (!user) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-stone-100 px-4'>
        <div className='w-full max-w-md bg-white rounded-xl shadow-lg p-8 text-center'>
          <h1 className='text-2xl font-semibold text-gray-900'>
            Welcome to Fragrantica Remake
          </h1>

          <p className='text-sm text-gray-500 mt-2'>
            Sign in or create an account to start building your perfume
            collection.
          </p>

          <div className='mt-6 flex gap-3 justify-center'>
            <Link
              to='/login'
              className='px-4 py-2 rounded-md bg-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition'
            >
              Sign In
            </Link>

            <Link
              to='/register'
              className='px-4 py-2 rounded-md border border-gray-300 text-sm font-medium hover:bg-gray-100 transition'
            >
              Register
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='min-h-screen bg-stone-100'>
      <div className='max-w-7xl mx-auto py-8 px-6'>
        <div className='mb-6'>
          <h1 className='text-2xl font-semibold text-gray-900'>
            Discover Perfumes
          </h1>
          <p className='text-sm text-gray-500 mt-1'>
            Browse and add fragrances to your personal collection
          </p>
        </div>

        <div className='mb-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm'>
          <form
            onSubmit={(e) => e.preventDefault()}
            className='flex flex-col gap-3 md:flex-row md:items-center'
          >
            <div className='flex-1'>
              <label className='sr-only' htmlFor='perfume-search'>
                Search perfumes
              </label>
              <input
                id='perfume-search'
                type='search'
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search by name, brand, or notes...'
                className='w-full rounded-full border border-stone-200 bg-stone-50 px-5 py-3 text-sm text-stone-700 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-300'
              />
            </div>
            <div className='text-sm text-stone-500 md:pr-3'>
              {filteredPerfumes.length} result{filteredPerfumes.length === 1 ? '' : 's'}
            </div>
          </form>
        </div>

        <PerfumeGrid user={user} perfumes={filteredPerfumes} collection={collection} setCollection={setCollection} perfumesLoading={perfumesLoading} collectionLoading={collectionLoading} perfumesError={perfumesError} />
      </div>
    </div>
  )
}

export default Home
