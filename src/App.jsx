import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ListaConvocatorias from './pages/ListaConvocatorias'
import Responder from './pages/Responder'
import Panel from './pages/panel/Panel'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/convocatorias" replace />} />
        <Route path="/convocatorias" element={<ListaConvocatorias />} />
        <Route path="/convocatorias/:id" element={<Responder />} />
        <Route path="/panel/*" element={<Panel />} />
        <Route path="*" element={<Navigate to="/convocatorias" replace />} />
      </Route>
    </Routes>
  )
}
