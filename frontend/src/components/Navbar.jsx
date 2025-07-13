import React from "react";
import { NavLink } from "react-router-dom";
import { assets } from "../assets/assets";

const Navbar = () => {
  return (
    <div className="flex justify-between text-sm py-4 mb-5 border-b border-b-gray-400 items-center ">
      <img src={assets.logo} alt="" className="w-44 cursor-pointer" />

      <ul className=" hidden md:flex gap-6 items-start font-medium">
        <NavLink to={"/"}>
          <li className="py-1">Home</li>
          <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden"/>
        </NavLink>
        <NavLink to={"/doctors"}>
          <li className="py-1">ALL DOCTORS</li>
            <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden"/>
        </NavLink>
        <NavLink to={"/about"}>
          <li className="py-1">ABOUT</li>
            <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden"/>
        </NavLink>
        <NavLink to={"/contact"}>
          <li className="py-1">CONTACT</li>
         <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden"/>
        </NavLink>
      </ul>

      <div>
        <button className="text-white px-8 py-3 rounded-full font-light">Create account</button>
      </div>
    </div>
  );
};

export default Navbar;
