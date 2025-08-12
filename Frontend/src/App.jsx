import React, { useContext } from 'react'
import AOS from 'aos';
import 'aos/dist/aos.css';
import { useEffect } from 'react';
import Homepage from './home/Homepage'
import { Navigate, Route, Routes } from 'react-router-dom'
// import Courses from './courses/Courses'
import Signup from './Components/Signup'
import Login from './Components/Login'
import Contactmain from './Contactpage/Contactmain'
import Aboutmain from './AboutPage/Aboutmain'
import Navbar from './Components/Navbar';
import { UserContext } from './context/UserContext';
import Books from './pages/Books.jsx';
import NotFound from './pages/NotFound';
// import Orderpage from './OrderPage/Orderpage'
// import Cartmain from './CartPage/Cartmain'
// import Confirm from './OrderedPage/Confirm';

const App = () => {

  const { user } = useContext(UserContext);

  console.log(user);

  // useEffect(() => {
  //   AOS.init({
  //     duration: 800,
  //     once: false,
  //   });
  // }, []);

  {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

  }

  return (

    <div className='dark:bg-slate-900 dark:text-white'>
      <Navbar />
      <Routes>
        <Route path='/' element={<Homepage />} />
        <Route path='/books' element={<Books />} />
        <Route path='*' element={<NotFound />} />
        <Route path='/signup' element={user ? <Navigate to="/" /> : <Signup />} />
        <Route path='/login' element={user ? <Navigate to="/" /> : <Login />} />
        <Route path='/contact' element={<Contactmain />} />
        <Route path='/about' element={<Aboutmain />} />
        {/* <Route path='/orders' element={< Confirm/>}/> */}
        {/* <Route path='/shop' element={<Orderpage/>}/> */}
        {/* <Route path='/cart' 
      element = {authUser? <Cartmain/> : <Navigate to="/"/>}/> */}

      </Routes>
    </div>

  );
}

export default App