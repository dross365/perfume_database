import api from '../api/axios.js'
import NoteBlock from './NoteBlock.jsx'

const imageBaseUrl = (api.defaults.baseURL || 'http://localhost:3000').replace(
  /\/api\/?$/,
  ''
)

const BigPerfumeCard = ({ perfume }) => {
  const topNotes = Array.isArray(perfume.top_notes) ? perfume.top_notes : []
  const middleNotes = Array.isArray(perfume.middle_notes)
    ? perfume.middle_notes
    : []
  const baseNotes = Array.isArray(perfume.base_notes) ? perfume.base_notes : []

  return (
    <div className='rounded-3xl border border-stone-200 bg-white shadow-lg'>
      <div className='grid gap-8 p-6 md:grid-cols-[0.9fr_1.1fr] md:p-10'>
        <div className='rounded-2xl bg-stone-50 p-6'>
          <div className='flex items-center justify-center rounded-2xl border border-stone-200 bg-white p-6'>
            <img
              src={
                perfume.image_url
                  ? `${imageBaseUrl}/uploads/${perfume.image_url}`
                  : ''
              }
              alt={perfume.name}
              className='max-h-[360px] w-auto object-contain'
            />
          </div>
        </div>

        <div className='flex flex-col gap-6'>
          <div className='space-y-2'>
            <p className='text-xs font-semibold uppercase tracking-[0.3em] text-stone-400'>
              Fragrance
            </p>
            <h1 className='text-3xl font-semibold text-stone-900 sm:text-4xl'>
              {perfume.name}
            </h1>
            <div className='flex flex-wrap items-center gap-3 text-sm text-stone-500'>
              <span className='rounded-full border border-stone-200 bg-stone-50 px-3 py-1'>
                {perfume.brand}
              </span>
              {perfume.price != null && perfume.price !== '' && (
                <span className='rounded-full border border-stone-200 bg-white px-3 py-1 font-medium text-stone-700'>
                  ${perfume.price}
                </span>
              )}
            </div>
          </div>

          {perfume.description && (
            <p className='text-sm leading-7 text-stone-600'>
              {perfume.description}
            </p>
          )}

          <div className='grid gap-4 sm:grid-cols-3'>
            <NoteBlock title='Top' notes={topNotes} />
            <NoteBlock title='Middle' notes={middleNotes} />
            <NoteBlock title='Base' notes={baseNotes} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default BigPerfumeCard
