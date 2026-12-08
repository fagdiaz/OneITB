import React from 'react'
import { Link } from 'react-router-dom'
import { Nav } from './Nav'


// Shell público legacy -> compone marca ONEITB y barra Nav -> renderiza encabezado.
export const Header = () => {
  return (
    <header className="layout__navbar">

            <div className="navbar__header">
                <Link to="/" className="navbar__title">ONEITB</Link>
            </div>

            <Nav></Nav>
        </header>
  )
}

