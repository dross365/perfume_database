import React from 'react'

const NoteBlock = ({ title, notes }) => {
  return (
    <div className='rounded-xl border border-stone-200 bg-stone-50 p-3'>
      <h3 className='text-xs font-semibold uppercase tracking-wide text-gray-500'>
        {title} Notes
      </h3>
      <div className='mt-2 flex flex-wrap gap-2'>
        {notes.length ? (
          notes.map((note) => (
            <span
              key={note}
              className='rounded-full border border-stone-300 bg-white px-2 py-1 text-xs text-gray-700'
            >
              {note}
            </span>
          ))
        ) : (
          <span className='text-xs text-gray-400'>Not listed</span>
        )}
      </div>
    </div>
  )
}

export default NoteBlock
