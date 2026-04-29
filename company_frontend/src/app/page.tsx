"use client";
import React, { useState } from 'react';
import Connect from '@/components/connect';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';

export default function Service() {
  const [isConnectOpen, setConnectOpen] = useState<boolean>(false);
  const closeConnect = () => setConnectOpen(false);

  const sliderTexts = [
    {
      title: 'Become our partner, enter the future',
      description: 'Interactive Companies Limited offers you the opportunity to enter the online gaming industry using a fully integrated platform with the most renowned game providers worldwide.',
    },
    {
      title: 'Become our partner, enter the future',
      description: 'With our solution, you can launch and manage your organization at low startup costs, with advanced tools to:',
    },
    {
      title: 'Become our partner, enter the future',
      description: 'Customize your game portfolio with top-quality titles Manage every financial aspect: deposits, withdrawals, payouts, and real-time cash flows',
    },
    {
      title: 'Become our partner, enter the future',
      description: 'Track and optimize performance through detailed dashboards and reports',
    },
    {
      title: 'Become our partner, enter the future',
      description: 'Operate securely with proven infrastructure and processes',
    }
    , {
      title: 'Become our partner, enter the future',
      description: 'Whether you choose an Affiliate Account or a Partner Account, you’ll have access to our cutting-edge technology, dedicated support, and the freedom to grow your brand in a constantly expanding market.',

    }
    , {
      title: 'Become our partner, enter the future',
      description: '💼 Interactive Companies Limited — your partner for a successful gambling business.'
    }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  const nextText = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % sliderTexts.length);
  };

  const prevText = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + sliderTexts.length) % sliderTexts.length);
  };

  return (
    <>
      <div className="container-fluid mx-auto main-container overflow-x-hidden flex relative h-screen main-slider fixed-slider">
        <div
          className="min-w-full h-full bg-cover bg-center transition-all duration-300 flex items-center justify-center relative"
          style={{
            backgroundImage: `url('/assets/image/slider1.png')`
          }}
        >
          {/* Overlay slider.jpeg on top of the first image */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url('/assets/image/slider.jpeg')`,
              opacity: 0.7
            }}
          />
          <div className="text-white max-w-xl text-center relative z-10">
            {/* Casino logo above the title */}
            {/* <div className="mb-6">
              <img 
                src="/assets/image/casino_logo.jpeg" 
                alt="Casino Logo" 
                className="mx-auto w-32 h-32 object-contain"
              />
            </div> */}
            <h2 className="text-5xl font-bold mb-4" style={{ color: "#16153D" }}>{sliderTexts[currentIndex].title}</h2>
            <p className="text-lg" style={{ color: "#16153D" }}>{sliderTexts[currentIndex].description}</p>
            <a href="#" className='banner-btn'>Get Started</a>
          </div>
        </div>

        <div className="absolute top-1/2 flex w-full justify-between px-4">
          <button
            onClick={prevText}
            className="flex items-center w-10 h-10 justify-center rounded-full p-2 bg-gray-800 text-white hover:bg-gray-700"
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </button>
          <button
            onClick={nextText}
            className="flex items-center w-10 h-10 justify-center rounded-full p-2 bg-gray-800 text-white hover:bg-gray-700"
          >
            <FontAwesomeIcon icon={faChevronRight} />
          </button>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex justify-center border-on-bullets">
          {sliderTexts.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 mx-1 rounded-full ${currentIndex === index ? 'bg-yellow-600' : 'bg-gray-300'}`}
            />
          ))}
        </div>


      </div>


      {/* <div className="container mx-auto p-4 mt-5 wo-we-are">
  <div className="flex flex-wrap -mx-2 md:mt-10">
    <div className="w-full md:w-[40%] px-4">
      <div className="info-text">
      <h6 className='letter-spacing-15'>WHO WE ARE</h6>
        <h3 className='text-3xl font-semibold	py-4'>Lorem Ipsum is simply dummy text of the printing and typesetting industry</h3>
        <p className='gray-color'>Lorem Ipsum is simply dummy text of the printing and typesetting industry</p>

        <div className='ixon-box'>
          <div className='single-icon-box'>
          <img src="/assets/image/ib1.png" alt="Icon Box" />
            <div className='icon-box-text'>
              <h6>Lorem Ipsum is simply </h6>
              <p className='gray-color'>Lorem Ipsum is simply dummy text of the printing and typesetting industry. </p>
            </div>
          </div>

          <div className='single-icon-box'>
          <img src="/assets/image/ib1.png" alt="Icon Box" />
            <div className='icon-box-text'>
              <h6>Lorem Ipsum is simply </h6>
              <p className='gray-color'>Lorem Ipsum is simply dummy text of the printing and typesetting industry. </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="w-full md:w-[60%] px-2">
      <div className="info-image">
      <img src="/assets/image/infoimage.png" alt="Info Image" />
      </div>
    </div>
  </div>
</div>



<div className='services-section bg-light-gray py-10 md:py-20'>
<div className='title'>
    <h6 className='letter-spacing-15'>OUR SERVICES</h6>
    <h3 className='text-3xl font-semibold	py-4'>Lorem Ipsum is simply dummy text of the printing</h3>
    </div>
<div className="container mx-auto flex flex-col md:flex-row  flex-wrap justify-center items-center p-4">
  
  <div className="w-full md:w-[33%] p-4">
  
    <div className='service-box'>
      <div className='service-icon bg-primary-default'>
      <img src="/assets/image/i-service1.png" alt="Service Icon" />
      </div>
      <div className='service-text'>
        <h5>Lorem Ipsum is simply</h5>
        <p className='gray-color'>Expert buying consultation to find your dream property</p>
      </div>
    </div>
  </div>



  <div className="w-full md:w-[33%] p-4">
    
    <div className='service-box'>
      <div className='service-icon bg-primary-default'>
      <img src="/assets/image/i-service2.png" alt="Service Icon" />
      </div>
      <div className='service-text'>
        <h5>Lorem Ipsum is simply</h5>
        <p className='gray-color'>Expert buying consultation to find your dream property</p>
      </div>
    </div>
  </div>



  <div className="w-full md:w-[33%] p-4">
   
    <div className='service-box'>
      <div className='service-icon bg-primary-default'>
      <img src="/assets/image/i-service3.png" alt="Service Icon" />
      </div>
      <div className='service-text'>
        <h5>Lorem Ipsum is simply</h5>
        <p className='gray-color'>Expert buying consultation to find your dream property</p>
      </div>
    </div>
  </div>



  <div className="w-full md:w-[33%] p-4">
 
    <div className='service-box'>
      <div className='service-icon bg-primary-default'>
      <img src="/assets/image/i-service4.png" alt="Service Icon" />
      </div>
      <div className='service-text'>
        <h5>Lorem Ipsum is simply</h5>
        <p className='gray-color'>Expert buying consultation to find your dream property</p>
      </div>
    </div>
  </div>



  <div className="w-full md:w-[33%] p-4">
 
    <div className='service-box'>
      <div className='service-icon bg-primary-default'>
      <img src="/assets/image/i-service5.png" alt="Service Icon" />
      </div>
      <div className='service-text'>
        <h5>Lorem Ipsum is simply</h5>
        <p className='gray-color'>Expert buying consultation to find your dream property</p>
      </div>
    </div>
  </div>


  <div className="w-full md:w-[33%] p-4">
   
    <div className='service-box'>
      <div className='service-icon bg-primary-default'>
      <img src="/assets/image/i-service6.png" alt="Service Icon" />
      </div>
      <div className='service-text'>
        <h5>Lorem Ipsum is simply</h5>
        <p className='gray-color'>Expert buying consultation to find your dream property</p>
      </div>
    </div>
  </div>

</div>
</div>



<div className='services-section py-10 md:py-20'>
<div className='title'>
    <h6 className='letter-spacing-15 uppercase'>Connect to the future</h6>
    <h3 className='text-3xl font-semibold	py-4'>Lorem Ipsum is simply</h3>
    </div>
<div className="container mx-auto flex flex-col md:flex-row  flex-wrap justify-center items-center p-4">
  
  <div className="w-full md:w-[33%] p-4">
  
    <div className='service-box'>
      <div className='connect-text'>
        <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
      </div>
    </div>
  </div>



  <div className="w-full md:w-[33%] p-4">
   
    <div className='service-box'>
      <div className='connect-text'>
        <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
      </div>
    </div>
  </div>



  <div className="w-full md:w-[33%] p-4">
   
    <div className='service-box'>
      <div className='connect-text'>
        <p>Lorem Ipsum is simply dummy text of the printing and typesetting industry.</p>
      </div>
    </div>
  </div>


</div>

<div className='button-row text-center mt-8'>
  <a href='#' className='bg-primary-default service-btn px-5 rounded-[30px] h-[40px]'>Contact Us</a>
</div>
</div>



<div className='bg-light-gray partner-section'>
<div className="w-full partner-wrap mx-auto">
  <div className="flex flex-wrap  md:mt-10">
    <div className="w-full md:w-[55%] px-4 partner-box">
      <div className="info-text">
      <h6 className='letter-spacing-15 uppercase'>Become our Partner</h6>
        <h3 className='text-3xl font-semibold	py-4'>Lorem Ipsum is simply dummy text of the </h3>
        <div className='partner-counts mt-5'>
        <div className='partner-count text-left'>
        <img src="/assets/image/i-partner1.png" alt="Partner Icon" />
          <h4>Lorem Ipsum is simply dummy</h4>
        </div>

        <div className='partner-count text-center'>
        <img src="/assets/image/i-partner2.png" alt="Partner Icon" />
          <h4>Lorem Ipsum is simply dummy</h4>
        </div>

        <div className='partner-count text-right'>
        <img src="/assets/image/i-partner3.png" alt="Partner Icon" />
          <h4>Lorem Ipsum is simply dummy</h4>
        </div>
        </div>
      </div>
    </div>
    <div className="w-full md:w-[45%]">
      <div className="partner-image">
      <img src="/assets/image/partnerimage.png" alt="partner Image" />
      </div>
    </div>
  </div>
</div>
</div> */}

      <Connect isOpen={isConnectOpen} onClose={closeConnect} />

    </>
  );
}
