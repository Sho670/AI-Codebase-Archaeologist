import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { RepoProvider } from './contexts/RepoContext.jsx'
import router from './routes/index.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RepoProvider>
      <RouterProvider router={router} />
    </RepoProvider>
  </StrictMode>,
)
