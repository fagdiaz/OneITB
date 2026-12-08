import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

// Ruta /logout -> ejecuta logout en AuthContext con guard desmontaje -> redirige a /login.
export const Logout = () => {
  const { logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false

    // Efecto de montaje -> cierra sesión de forma asíncrona -> navega a /login si sigue montado.
    const closeSession = async () => {
      await logout()
      if (!cancelled) {
        navigate('/login', { replace: true })
      }
    }

    closeSession()

    return () => {
      cancelled = true
    }
  }, [logout, navigate])

  return (
    <h1>Cerrando sesión...</h1>
  )
}
