import React from "react";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { assets } from "../assets/assets";

const Navbar = () => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);


  const [token, setToken] = useState(true);
  return (
    <div className="flex justify-between text-sm py-4 mb-5 border-b border-b-gray-400 items-center ">
      <img onClick={()=>navigate("/")} src={assets.logo} alt="" className="w-44 cursor-pointer" />

      <ul className=" hidden md:flex gap-6 items-start font-medium">
        <NavLink to={"/"}>
          <li className="py-1">Home</li>
          <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden" />
        </NavLink>
        <NavLink to={"/doctors"}>
          <li className="py-1">ALL DOCTORS</li>
          <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden" />
        </NavLink>
        <NavLink to={"/about"}>
          <li className="py-1">ABOUT</li>
          <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden" />
        </NavLink>
        <NavLink to={"/contact"}>
          <li className="py-1">CONTACT</li>
          <hr className="border-none outline-none h-0.5 w-3/5 bg-primary m-auto hidden" />
        </NavLink>
      </ul>

      <div className="flex items-center">
        {token ? (
          <div className="flex items-center gap-4 cursor-pointer group relative">
            <img src={assets.profile_pic} alt="" className="w-8 rounded-full" />
            <img src={assets.dropdown_icon} alt="" className="w-2.5" />
            <div className="absolute top-0 right-4 pt-14 text-base font-medium text-gray-600 z-20 hidden group-hover:block">
              <div className="min-w-48 bg-stone-100 rounded flex flex-col gap-4 p-4">
                <p className="hover:text-black" onClick={()=>navigate("/my-profile")}>My Profile</p>
                <p className="hover:text-black" onClick={()=>navigate("/my-appointments")}>My Appointments</p>
                <p className="hover:text-black" onClick={()=>setToken(false)}>Logout</p>
              </div>
            </div>
          </div>
        ) : (
          <button
            onClick={() => navigate("/login")}
            className="bg-primary cursor-pointer text-white px-8 py-3 rounded-full font-light md:block"
          >
            Create account
          </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;
