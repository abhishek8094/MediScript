import React from "react";
import { assets } from "../assets/assets";

const Footer = () => {
  return (
    <div className="md:mx-10">
      <div className="flex flex-col sm:grid grid-cols-[3fr_1fr_1fr] gap-14 my-10 mt-40 text-sm">
        {/* left Secion */}
        <div>
          <img src={assets.logo} alt="" className="mb-5 w-40" />
          <p className="w-full md:w-2/3 text-gray-600 leading-6">
            Lorem ipsum dolor sit amet consectetur adipisicing elit. Eveniet
            laborum odit fugiat quae eum illum ad vitae obcaecati, voluptatibus,
            nesciunt nulla quis nemo incidunt minima voluptatem possimus beatae
            ratione laudantium. Commodi blanditiis explicabo iusto totam
            doloribus aperiam culpa nostrum quae? Ut doloribus sapiente
            repellendus aspernatur aliquid reprehenderit vel, animi delectus
            maiores impedit minus culpa deleniti minima obcaecati facere
            distinctio? Architecto.
          </p>
        </div>
        {/* center Section  */}
        <div className="">
          <p className="text-xl font-medium mb-5">COMPANY</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>Home</li>
            <li>About us</li>
            <li>Contact us </li>
            <li>Privcy policy</li>
          </ul>
        </div>
        {/* right Section */}
        <div>
          <p className="text-xl font-medium mb-5">GET IN TOUCH</p>
          <ul className="flex flex-col gap-2 text-gray-600">
            <li>+91 1234567890</li>
            <li>a@gmail.com</li>
          </ul>
        </div>
      </div>
      {/* Copyright text  */}
      <div>
        <hr />
        <p className="py-5 text-sm text-center">Copyright 2024@ Mediscripto - All Right Reserved.</p>
      </div>
    </div>
  );
};

export default Footer;
