import React from 'react';
import { Link } from 'react-router-dom';

function Cards({ book }) {
  return (
    <div className="p-2">
      <div className="w-full h-[430px] rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-white dark:bg-slate-900 shadow-sm hover:shadow-lg transition-shadow duration-300">

        {/* Image Section */}
        <div className="h-56 w-full bg-gray-100 flex items-center justify-center">
          <img
            src={book.image}
            alt={book.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
            }}
          />
        </div>

        {/* Card Content */}
        <div className="p-4 space-y-2 text-slate-800 dark:text-white">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold truncate">{book.title}</h2>
            <span className="text-xs px-2 py-1 rounded-full bg-pink-500 dark:bg-teal-700 text-white">
              {book.category}
            </span>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">{book.description}</p>

          <div className="flex items-center justify-between pt-2">
            <div className="text-sm font-semibold px-3 py-1 rounded-full border border-gray-300 dark:border-gray-600 text-slate-800 dark:text-white">
              ₹{book.price}
            </div>
            <Link
              to="/shop"
              state={{ book }}
              className="text-sm font-medium px-3 py-1 rounded-full border-pink-300 text-pink-500 dark:border
              hover:bg-pink-500 hover:text-white transition-colors duration-200"
            >
              Buy Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cards;
