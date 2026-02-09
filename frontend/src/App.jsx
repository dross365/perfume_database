import React, { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Home from './pages/Home'
import Register from './pages/Register'
import NotFound from './pages/NotFound'
import { Routes, Route, Navigate } from 'react-router-dom'
import api from './api/axios'
import MyCollection from './pages/MyCollection'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminPerfumesPage from './pages/admin/AdminPerfumesPage'
import AddPerfume from './pages/admin/AddPerfume'
import UpdatePerfume from './pages/admin/UpdatePerfume'
import SinglePerfumePage from './pages/SinglePerfumePage'

const App = () => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [perfumes, setPerfumes] = useState([])
  const [perfumesLoading, setPerfumesLoading] = useState(true)
  const [perfumesError, setPerfumesError] = useState(null)
  const [collection, setCollection] = useState([])
  const [collectionLoading, setCollectionLoading] = useState(false)

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('/auth/me')
        setUser(res.data)
      } catch (err) {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    const fetchPerfumes = async () => {
      try {
        setPerfumesLoading(true)
        setPerfumesError(null)
        const res = await api.get('/perfumes')
        setPerfumes(res.data)
      } catch (err) {
        console.error(err.message)
        setPerfumesError('Error fetching perfume api')
      } finally {
        setPerfumesLoading(false)
      }
    }

    fetchUser()
    fetchPerfumes()
  }, [])

  useEffect(() => {
    const fetchCollection = async () => {
      if (!user) {
        setCollection([])
        return
      }

      try {
        setCollectionLoading(true)
        const res = await api.get('/collection')
        setCollection(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setCollectionLoading(false)
      }
    }

    fetchCollection()
  }, [user])

  if (loading) {
    return <h2 className='text-center'>Loading...</h2>
  }

  return (
    <>
      <Navbar user={user} setUser={setUser} />
      <Routes>
        <Route
          path='/'
          element={
            <Home
              user={user}
              perfumes={perfumes}
              collection={collection}
              setCollection={setCollection}
              perfumesLoading={perfumesLoading}
              collectionLoading={collectionLoading}
              perfumesError={perfumesError}
            />
          }
        />
        <Route
          path='/login'
          element={user ? <Navigate to='/' /> : <Login setUser={setUser} />}
        />
        <Route
          path='/register'
          element={user ? <Navigate to='/' /> : <Register />}
        />
        <Route
          path='/my-collection'
          element={user ? <MyCollection /> : <Navigate to='/login' />}
        />
        <Route
          path='/:perfumeId'
          element={
            user ? (
              <SinglePerfumePage perfumes={perfumes} />
            ) : (
              <Navigate to='/login' />
            )
          }
        />
        <Route
          path='/admin-dashboard'
          element={
            user?.role === 'admin' ? (
              <AdminDashboard />
            ) : (
              <Navigate to='/' replace />
            )
          }
        />
        <Route
          path='/admin-dashboard/perfumes'
          element={
            user?.role === 'admin' ? <AdminPerfumesPage /> : <Navigate to='/' />
          }
        />
        <Route
          path='/admin-dashboard/perfumes/add'
          element={
            user?.role === 'admin' ? <AddPerfume /> : <Navigate to='/' />
          }
        />
        <Route
          path='/admin-dashboard/perfumes/update/:perfumeId'
          element={
            user?.role === 'admin' ? <UpdatePerfume /> : <Navigate to='/' />
          }
        />
        <Route path='*' element={<NotFound />} />
      </Routes>
    </>
  )
}

export default App
