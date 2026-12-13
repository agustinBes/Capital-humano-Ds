'use client';
import '../globals.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { useState } from 'react';
import '/estilos/index.css';
import MyHeader from '@/componentes/Navegacion';
import Placeholder from 'react-bootstrap/Placeholder';
export default function Index() {
return (
  <div className='contenedor'>
<MyHeader />
<div className='contenido'>
<Placeholder/>
</div>
</div>
);
}