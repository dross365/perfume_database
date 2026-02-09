import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'

const imageBaseUrl = (api.defaults.baseURL || 'http://localhost:3000').replace(
  /\/api\/?$/,
  ''
)

const UpdatePerfume = ({ setUser }) => {
  const navigate = useNavigate()
  const { perfumeId } = useParams()
  const [perfume, setPerfume] = useState(null)

  const [imageFile, setImageFile] = useState(null)
  const fileInputRef = useRef(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [form, setForm] = useState({
    name: '',
    brand: '',
    price: '',
    description: '',
  })
  const [notes, setNotes] = useState({ top: [], middle: [], base: [] })
  const [noteInputs, setNoteInputs] = useState({
    top: '',
    middle: '',
    base: '',
  })

  useEffect(() => {
    const fetchPerfume = async () => {
      try {
        setFetching(true)
        const res = await api.get('/admin/perfumes')
        const found = res.data.find(
          (item) => String(item.id) === String(perfumeId)
        )
        if (!found) {
          navigate('/admin-dashboard/perfumes')
          return
        }
        setPerfume(found)
        setForm({
          name: found.name || '',
          brand: found.brand || '',
          price: found.price ?? '',
          description: found.description || '',
        })
        setNotes({
          top: Array.isArray(found.top_notes) ? found.top_notes : [],
          middle: Array.isArray(found.middle_notes) ? found.middle_notes : [],
          base: Array.isArray(found.base_notes) ? found.base_notes : [],
        })
      } catch (err) {
        setError('Failed to load perfume')
        navigate('/admin-dashboard/perfumes')
      } finally {
        setFetching(false)
      }
    }

    fetchPerfume()
  }, [perfumeId, navigate])

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(
        perfume?.image_url ? `${imageBaseUrl}/uploads/${perfume.image_url}` : ''
      )
      return
    }

    const url = URL.createObjectURL(imageFile)
    setPreviewUrl(url)

    return () => URL.revokeObjectURL(url)
  }, [imageFile, perfume])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const fileSelectedHandler = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
  }

  const handleNoteKeyDown = (tier) => (e) => {
    if (e.key !== 'Enter' && e.key !== ',') return
    e.preventDefault()

    const value = noteInputs[tier].trim()
    if (!value) return

    setNotes((prev) => ({
      ...prev,
      [tier]: prev[tier].includes(value) ? prev[tier] : [...prev[tier], value],
    }))
    setNoteInputs((prev) => ({ ...prev, [tier]: '' }))
  }

  const removeNote = (tier, value) => {
    setNotes((prev) => ({
      ...prev,
      [tier]: prev[tier].filter((note) => note !== value),
    }))
  }

  const clearImage = () => {
    setImageFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    try {
      setLoading(true)
      setError(null)

      if (!perfumeId) {
        throw new Error('Missing perfume id')
      }

      const data = new FormData()
      data.append('name', form.name)
      data.append('brand', form.brand)
      if (form.description.trim() !== '') {
        data.append('description', form.description)
      }
      if (form.price !== '') {
        data.append('price', form.price)
      }
      data.append('top_notes', JSON.stringify(notes.top))
      data.append('middle_notes', JSON.stringify(notes.middle))
      data.append('base_notes', JSON.stringify(notes.base))
      if (imageFile) {
        data.append('image', imageFile)
      }

      const res = await api.patch(`/admin/perfumes/${perfumeId}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setUser?.(res.data.user)
      navigate('/admin-dashboard/perfumes')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update perfume')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='min-h-screen bg-stone-100 px-4 py-10'>
      <div className='mx-auto w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl'>
        <div className='grid gap-0 md:grid-cols-[1.05fr_1fr]'>
          <div className='flex flex-col justify-between bg-stone-50 p-8'>
            <div>
              <h1 className='text-2xl font-semibold text-gray-900'>
                Update Perfume
              </h1>
              <p className='mt-2 text-sm text-gray-600'>
                Upload a product photo and fill in the details on the right.
              </p>
            </div>

            <div className='mt-6 flex flex-1 flex-col'>
              <div className='relative flex-1 overflow-hidden rounded-xl border border-dashed border-stone-300 bg-white'>
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt='Perfume preview'
                      className='h-full w-full object-cover'
                    />
                    <button
                      type='button'
                      onClick={clearImage}
                      className='absolute right-3 top-3 rounded-full border border-white/70 bg-white/90 px-2 py-1 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-white hover:cursor-pointer'
                      aria-label='Clear image'
                    >
                      X
                    </button>
                  </>
                ) : (
                  <div className='flex h-full items-center justify-center p-8 text-center text-sm text-gray-500'>
                    Preview will appear here.
                  </div>
                )}
              </div>

              <label className='mt-4 inline-flex cursor-pointer items-center justify-center gap-2 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 transition hover:border-gray-900'>
                Upload Image
                <input
                  type='file'
                  name='image'
                  accept='image/*'
                  ref={fileInputRef}
                  onChange={fileSelectedHandler}
                  className='hidden'
                />
              </label>
              {imageFile && (
                <p className='mt-2 text-xs text-gray-500'>
                  Selected: {imageFile.name}
                </p>
              )}
              {!imageFile && perfume?.image_url && (
                <p className='mt-2 text-xs text-gray-500'>
                  Current: {perfume.image_url}
                </p>
              )}
            </div>
          </div>

          <div className='p-8'>
            {error && (
              <div className='mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-600'>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className='space-y-4'>
              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  Perfume name
                </label>
                <input
                  type='text'
                  name='name'
                  value={form.name}
                  onChange={handleChange}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
                  placeholder='Santal 33'
                  required
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  House
                </label>
                <input
                  type='text'
                  name='brand'
                  value={form.brand}
                  onChange={handleChange}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
                  placeholder='Le Labo'
                  required
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  Description (optional)
                </label>
                <textarea
                  name='description'
                  value={form.description}
                  onChange={handleChange}
                  className='min-h-[120px] w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900'
                  placeholder='Warm woods, soft leather, and a clean musk finish.'
                />
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  Price (optional)
                </label>
                <div className='flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-sm focus-within:ring-2 focus-within:ring-gray-900'>
                  <span className='text-gray-500'>$</span>
                  <input
                    type='number'
                    name='price'
                    value={form.price}
                    onChange={handleChange}
                    className='w-full border-0 bg-transparent p-0 text-sm focus:outline-none'
                    placeholder='150'
                    min='0'
                    step='0.01'
                  />
                </div>
              </div>

              <div className='pt-2'>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  Top notes
                </label>
                <div className='flex flex-wrap gap-2 rounded-md border border-gray-300 px-3 py-2'>
                  {notes.top.map((note) => (
                    <span
                      key={`top-${note}`}
                      className='inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-2 py-1 text-xs text-gray-700'
                    >
                      {note}
                      <button
                        type='button'
                        onClick={() => removeNote('top', note)}
                        className='text-gray-400 hover:text-gray-700'
                      >
                        x
                      </button>
                    </span>
                  ))}
                  <input
                    type='text'
                    name='top_notes'
                    value={noteInputs.top}
                    onChange={(e) =>
                      setNoteInputs((prev) => ({
                        ...prev,
                        top: e.target.value,
                      }))
                    }
                    onKeyDown={handleNoteKeyDown('top')}
                    className='min-w-[120px] flex-1 border-0 p-0 text-sm focus:outline-none'
                    placeholder='Type a note and press Enter'
                  />
                </div>
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  Middle notes
                </label>
                <div className='flex flex-wrap gap-2 rounded-md border border-gray-300 px-3 py-2'>
                  {notes.middle.map((note) => (
                    <span
                      key={`middle-${note}`}
                      className='inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-2 py-1 text-xs text-gray-700'
                    >
                      {note}
                      <button
                        type='button'
                        onClick={() => removeNote('middle', note)}
                        className='text-gray-400 hover:text-gray-700'
                      >
                        x
                      </button>
                    </span>
                  ))}
                  <input
                    type='text'
                    name='middle_notes'
                    value={noteInputs.middle}
                    onChange={(e) =>
                      setNoteInputs((prev) => ({
                        ...prev,
                        middle: e.target.value,
                      }))
                    }
                    onKeyDown={handleNoteKeyDown('middle')}
                    className='min-w-[120px] flex-1 border-0 p-0 text-sm focus:outline-none'
                    placeholder='Type a note and press Enter'
                  />
                </div>
              </div>

              <div>
                <label className='mb-1 block text-sm font-medium text-gray-700'>
                  Base notes
                </label>
                <div className='flex flex-wrap gap-2 rounded-md border border-gray-300 px-3 py-2'>
                  {notes.base.map((note) => (
                    <span
                      key={`base-${note}`}
                      className='inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-2 py-1 text-xs text-gray-700'
                    >
                      {note}
                      <button
                        type='button'
                        onClick={() => removeNote('base', note)}
                        className='text-gray-400 hover:text-gray-700'
                      >
                        x
                      </button>
                    </span>
                  ))}
                  <input
                    type='text'
                    name='base_notes'
                    value={noteInputs.base}
                    onChange={(e) =>
                      setNoteInputs((prev) => ({
                        ...prev,
                        base: e.target.value,
                      }))
                    }
                    onKeyDown={handleNoteKeyDown('base')}
                    className='min-w-[120px] flex-1 border-0 p-0 text-sm focus:outline-none'
                    placeholder='Type a note and press Enter'
                  />
                </div>
              </div>

              <button
                type='submit'
                disabled={loading}
                className='w-full rounded-md bg-gray-900 py-2 text-sm font-medium text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {loading ? 'Updating perfume…' : 'Update Perfume'}
              </button>

              <p className='text-xs text-gray-500'>
                Make sure the image is under 5MB for faster uploads.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UpdatePerfume
