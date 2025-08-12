import React, { useContext, useEffect, useState } from 'react'
import Cards from './Cards';
import { toast } from "react-hot-toast";
import axios from "axios";

const BestSeller = () => {
  const [books, setBooks] = useState([]);

  const URI = import.meta.env.VITE_BACKEND_URI;

  const fetchBookDetails = async () => {
    try {

      const { data } = await axios.get(URI + '/api/books');

      console.log(data.data);

      if (data.success) {
        setBooks(data.data);
      }

    } catch (err) {
      console.log(err.message)
      toast.error(err?.response?.data.message)
    }
  }


  useEffect(() => {
    fetchBookDetails()
  }, []);



  return (
    <div className="max-w-screen-2xl container mx-auto px-2 md:px-20">
      <div className="md:ml-2 my-3 ml-3 md:mt-1">
        <h1 className="text-semibold text-xl pb-2 mt-10">Free Offered Courses</h1>
        <p className="dark:text-slate-500 text-zinc-700 mt-2">
          A good bookstore feels like home for every reader — A place where stories come alive and knowledge finds you. From timeless classics to hidden gems, every corner holds a new discovery. It’s a peaceful space to explore, reflect, and grow with every page you turn.
        </p>
        {
          books.splice(0, 3).map((book) => {
            return (
              <Cards book={book} />
            )
          })
        }
      </div>


    </div>
  )
}

export default BestSeller 