import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from "react-hot-toast";
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { UserContextProvider } from './context/UserContext.jsx'


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <UserContextProvider>

      <div className='dark:bg-slate-900 dark:text-white' >
        <App />
      </div>
      <Toaster />

    </UserContextProvider>
  </BrowserRouter>

)
