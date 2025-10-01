import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Reception from './pages/Reception'
import Billing from './components/Billing'
import PatientForm from './components/Patiantform'
import PatientTable from './components/PatientTable'
import AssignDoctor from './components/AssingDoctor'
import AdminDashboard from './pages/Admin'
import Admin from './pages/Admin'
import Doctor from './pages/Doctor'
import Lab from './pages/Lab'


function App() {
 

  return (
    <>
    <Routes>
      <Route path="/" element={<Login/>}  />
      <Route path='/reception' element={<Reception/>} />
      <Route path='/billing' element={<Billing/>} />
      <Route path='/patierntfrom' element={<PatientForm/>} />
      <Route path='/table' element={<PatientTable/>} />
      <Route path='/assingdoctor' element={<AssignDoctor/>} />
      <Route path='/admin' element={<Admin/>} />
      <Route path='/doctor' element={<Doctor/>} />
      <Route path='/lab' element={<Lab/>} />
    </Routes>
    </>
  )
}

export default App
