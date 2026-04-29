"use client";
import React, { useState } from 'react';
import Connect from '@/components/connect';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

export default function Service() {
  const [isConnectOpen, setConnectOpen] = useState<boolean>(false);
  const closeConnect = () => setConnectOpen(false);

  const sliders = [
    {
      title: 'Partner First',
      description: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industrys standard dummy text ever since the',
      image: '/assets/image/slider1.png'
    },
    {
      title: 'Partner Second',
      description: 'Our second service provides great value for small businesses.',
      image: '/assets/image/slider2.png'
    },
    {
      title: 'Partner Third',
      description: 'Ideal for professionals looking to scale quickly.',
      image: '/assets/image/slider3.png'
    },
    {
      title: 'Partner Fourth',
      description: 'An all-inclusive package with top-tier support.',
      image: '/assets/image/slider4.png'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const nextImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % sliders.length);
  };

  const prevImage = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + sliders.length) % sliders.length);
  };

  return (
    <>
    <div className="container-fluid mx-auto main-container overflow-x-hidden flex relative h-screen main-slider fixed-slider">
      {sliders.map((slider, index) => (
        <div
          key={index}
          className="min-w-full h-full bg-cover bg-center transition-all duration-300 flex items-center justify-center"
          style={{
            transform: `translateX(${(-currentIndex) * 100}%)`,
            backgroundImage: `url(${slider.image})`
          }}
        >
          <div className="text-white max-w-xl text-center">
            <h2 className="text-5xl font-bold mb-4">{slider.title}</h2>
            <p className="text-lg">{slider.description}</p>
            <a href="#" className='banner-btn'>Get Started</a>
          </div>
        </div>
      ))}

      <div className="absolute top-1/2 flex w-full justify-between px-4">
        <button
          onClick={prevImage}
          className="flex items-center w-10 h-10 justify-center rounded-full p-2 bg-gray-800 text-white hover:bg-gray-700"
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        <button
          onClick={nextImage}
          className="flex items-center w-10 h-10 justify-center rounded-full p-2 bg-gray-800 text-white hover:bg-gray-700"
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex justify-center border-on-bullets">
        {sliders.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={`w-3 h-3 mx-1 rounded-full ${currentIndex === index ? 'bg-yellow-600' : 'bg-gray-300'}`}
          />
        ))}
      </div>


    </div>




<Connect isOpen={isConnectOpen} onClose={closeConnect} />

    </>        
  );
}
