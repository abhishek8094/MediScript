import React, { useContext, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";

const Doctor = () => {
  const navigate = useNavigate();
  const { doctors } = useContext(AppContext);
  const { speciality } = useParams();

  const [filterDoc, setFilterDoc] = useState([]);
  const [specialities] = useState([
    "General physicians",
    "Gynecologist",
    "Dermatologist",
    "Pediatricians",
    "Neurologist",
    "Gastroenterologist",
  ]);

  const applyFilter = () => {
    if (speciality) {
      const filteredDoc = doctors.filter(
        (doc) => doc.speciality === speciality
      );
      setFilterDoc(filteredDoc);
    } else {
      setFilterDoc(doctors);
    }
  };

  useEffect(() => {
    applyFilter();
  }, [speciality, doctors]);

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-gray-50">
      {/* Left Sidebar */}
      <div className="w-full md:w-1/4 bg-white p-6 ">
        <h2 className="text-md font-medium  text-gray-600 mb-4">
          Browse through the doctors specialities
        </h2>
        <div className="space-y-3">
          {specialities.map((item, idx) => (
            <p
              key={idx}
              onClick={() =>
                item === speciality
                  ? navigate(`/doctors`)
                  : navigate(`/doctors/${item}`)
              }
              className={`cursor-pointer px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-100 hover:text-blue-700 transition ${
                speciality === item
                  ? "bg-blue-200 text-blue-800 font-semibold"
                  : ""
              }`}
            >
              {item}
            </p>
          ))}
        </div>
      </div>

      {/* Right Content Area */}
      <div className="w-full md:w-3/4 p-6">
        {filterDoc.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filterDoc.map((item, index) => (
              <div
                onClick={() => navigate(`/appointment/${item._id}`)}
                className="border border-blue-200 rounded-xl overflow-hidden shadow-md hover:shadow-xl cursor-pointer hover:-translate-y-2 transition-all duration-300 bg-white"
                key={index}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-48 object-cover bg-blue-50"
                />
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm text-green-500 mb-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    <p>Available</p>
                  </div>
                  <p className="text-lg font-semibold text-gray-800">
                    {item.name}
                  </p>
                  <p className="text-sm text-gray-500">{item.speciality}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-600">
            No doctors available for this speciality.
          </p>
        )}
      </div>
    </div>
  );
};

export default Doctor;
