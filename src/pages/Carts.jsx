import axios from "axios";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";

function Cart() {
  const [bookingData, setBookingData] = useState([]);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [nights, setNights] = useState(0);

  // Room Types & Price Mapping
  const roomPrices = {
    single: 50, // $50 per night
    double: 100, // $100 per night
    family: 200, // $200 per night
  };

  // Load data from localStorage
  useEffect(() => {
    const getData = JSON.parse(localStorage.getItem("products")) || [];
    const update = getData.map((item) => ({
      ...item,
      quantity: 1,
      maxQuantity: item.quantity,
      roomType: item.roomType || "single", // Default to single
    }));
    setBookingData(update);
  }, []);

  const getCustomer = localStorage.getItem("customer");

  let customerOrder = "";

  if (getCustomer) {
    customerOrder = JSON.parse(getCustomer).data.customer.name;
  }

  console.log("Customer:", customerOrder);

  // Handle Check-in & Check-out Validation
  const handleDateChange = (type, value) => {
    if (type === "checkIn") {
      setCheckIn(value);
    } else {
      setCheckOut(value);
    }
  };

  useEffect(() => {
    if (checkIn && checkOut) {
      const start = new Date(checkIn);
      const end = new Date(checkOut);

      if (end <= start) {
        alert("Check-out date must be after check-in date.");
        setCheckOut("");
        setNights(0);
        return;
      }

      // Calculate nights
      const differenceInTime = end.getTime() - start.getTime();
      const differenceInDays = differenceInTime / (1000 * 3600 * 24);

      if (differenceInDays > 90) {
        alert("Booking cannot exceed 3 months (90 nights).");
        setCheckOut("");
        setNights(0);
        return;
      }

      setNights(differenceInDays);
    }
  }, [checkIn, checkOut]);

  // Confirm booking
  const handleBooking = () => {
    if (!customerOrder) {
      alert("Please login or enter customer details before booking");
      return;
    }

    if (!checkIn || !checkOut || nights <= 0) {
      alert("Please select valid check-in and check-out dates.");
      return;
    }

    axios
      .post("http://localhost:5000/create/order", {
        customer: customerOrder,
        checkIn,
        checkOut,
        nights,
        products: bookingData.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
          roomType: item.roomType,
        })),
      })
      .then((res) => {
        if (res.data.error) {
          alert(res.data.error);
        } else {
          alert("Booking successful!");
          localStorage.removeItem("products");
          setBookingData([]);
          setCheckIn("");
          setCheckOut("");
          setNights(0);
        }
      })
      .catch((error) => console.log(error));
  };

  // Delete booking item
  const handleDelete = (id) => {
    const updated = bookingData.filter((item) => item._id !== id);
    localStorage.setItem("products", JSON.stringify(updated));
    setBookingData(updated);
  };

  // Increment quantity
  const handleIncrement = (id) => {
    setBookingData((data) =>
      data.map((item) =>
        item._id === id
          ? {
              ...item,
              quantity:
                item.quantity < item.maxQuantity ? item.quantity + 1 : item.quantity,
            }
          : item
      )
    );
  };

  // Decrement quantity
  const handleDecrement = (id) => {
    setBookingData((data) =>
      data.map((item) =>
        item._id === id
          ? { ...item, quantity: item.quantity > 1 ? item.quantity - 1 : 1 }
          : item
      )
    );
  };

  // Calculate total price
  const totalPrice = bookingData.reduce((sum, item) => {
    const pricePerNight = roomPrices[item.roomType] || 50; // Default single
    return sum + pricePerNight * nights * item.quantity;
  }, 0);

  return (
    <div className="bg-gray-50 min-h-screen p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Booking Details */}
        <div className="md:col-span-2 bg-white rounded-2xl shadow-lg p-4 md:p-6">
          <h3 className="text-2xl font-bold mb-4 text-gray-800">Your Bookings</h3>

          {bookingData.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No bookings yet</p>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-gray-600">
                  <th className="py-3">ROOM DETAILS</th>
                  <th className="text-center">NIGHTS</th>
                  <th>TYPE</th>
                  <th>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {bookingData.map((room) => {
                  const pricePerNight = roomPrices[room.roomType] || 50;
                  return (
                    <motion.tr
                      key={room._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="py-4 flex items-center gap-4">
                        <img
                          src={`http://localhost:5000/allImages/${room.prImage}`}
                          alt={room.name}
                          className="w-20 h-16 object-cover rounded-lg shadow-sm"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-800">{room.name}</h3>
                          <p className="text-sm text-purple-600">Hotel Room</p>
                          <button
                            onClick={() => handleDelete(room._id)}
                            className="text-red-500 text-sm mt-1 cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                      <td className="text-center">
                        <div className="flex items-center gap-2 justify-center">
                          <button
                            onClick={() => handleDecrement(room._id)}
                            className="px-2 py-1 border rounded hover:bg-gray-100"
                          >
                            -
                          </button>
                          <span className="px-2">{room.quantity}</span>
                          <button
                            onClick={() => handleIncrement(room._id)}
                            className="px-2 py-1 border rounded hover:bg-gray-100"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td>
                        <select
                          value={room.roomType}
                          onChange={(e) =>
                            setBookingData((data) =>
                              data.map((item) =>
                                item._id === room._id
                                  ? { ...item, roomType: e.target.value }
                                  : item
                              )
                            )
                          }
                          className="border rounded p-1"
                        >
                          <option value="single">Single - ${roomPrices.single}</option>
                          <option value="double">Double - ${roomPrices.double}</option>
                          <option value="family">Family - ${roomPrices.family}</option>
                        </select>
                      </td>
                      <td className="font-semibold">
                        ${pricePerNight * nights * room.quantity || 0}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Booking Summary */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg p-4 md:p-6"
        >
          <h3 className="text-2xl font-bold mb-6 text-gray-800">Booking Summary</h3>

          <div className="flex justify-between mb-4">
            <p className="text-gray-600">Rooms</p>
            <p className="font-medium">{bookingData.length}</p>
          </div>

          <h4 className="mb-2 text-sm font-medium">Check-in / Check-out</h4>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <input
              type="date"
              value={checkIn}
              onChange={(e) => handleDateChange("checkIn", e.target.value)}
              className="border p-2 rounded"
            />
            <input
              type="date"
              value={checkOut}
              onChange={(e) => handleDateChange("checkOut", e.target.value)}
              className="border p-2 rounded"
            />
          </div>

          {nights > 0 && (
            <p className="text-gray-600 mb-4">Total Nights: {nights}</p>
          )}

          <div className="flex justify-between font-semibold mb-4">
            <h3>Total Cost</h3>
            <h4>${totalPrice}</h4>
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleBooking}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-lg text-lg font-medium shadow-md"
          >
            Confirm Booking
          </motion.button>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default Cart;
