import React from 'react'
import Navbar from '../Components/Navbar'
import Banner from '../Components/Banner'
import Footer from '../Components/Footer'
import BestSeller from '../Components/BestSeller'


function Homepage() {
  return (
    <>
      <Navbar />
      <Banner />
      <BestSeller />
      <Footer />
    </>
  )
}

export default Homepage