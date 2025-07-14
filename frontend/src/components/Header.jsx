import React from "react";
import { assets } from "../assets/assets";

const Header = () => {
  return (
    <div className="flex flex-col md:flex-row flex-wrap bg-primary rounded-lg px-6 md:px-10 lg:px-20">
      {/* Left side  */}
      <div  className="md:w-1/2 flex flex-col justify-center items-start gap-6  py-10 md:py-[10vw] md:mb-[-30px]">
        <p className="text-3xl md:text-4xl text-white font-semibold leading-tight md:leading-tight lg:leading-tight">
          Book Appointment <br /> With Trusted Doctors
        </p>
        <div className="flex flex-col md:flex-row gap-3 items-center text-white text-sm font-start">
          <img src={assets.group_profiles} alt="" className="w-28" />
          <p className="w-full min-w-lg">
            Simply browse our extensive list of trusted doctors, <br className="hidden sm:block" />
            schedule an appointment hassle-free.

          </p>
        </div>
        <a href="#speciality" className="flex items-center gap-2 bg-white text-primary px-8 py-3 rounded-full text-gray-600 md:m-0 hover:scale-105 transition-all duration-300">
          Book appointment <img src={assets.arrow_icon} alt="" className="w-3" />
        </a>
      </div>
      {/* Right Side  */}
      <div className="relative  md:w-1/2">
        <img src={assets.header_img} alt="" className="w-full md:absolute bottom-0 h-auto rounded-lg" />
      </div>
    </div>
  );
};

export default Header;
