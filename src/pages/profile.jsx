// import { useEffect, useState } from "react";

// function Profile() {
//   const [user, setUser] = useState(null);

//   useEffect(() => {
//     const savedUser = JSON.parse(localStorage.getItem("customer"));
//     setUser(savedUser);
//   }, []);

//   if (!user) return <p>Loading profile...</p>;

//   return (
//     <div className="max-w-md mx-auto bg-white p-6 mt-10 shadow-lg rounded-xl">
//       <h2 className="text-2xl font-bold mb-4">Profile</h2>
//       <p><strong>Name:</strong> {user.name}</p>
//       <p><strong>Email:</strong> {user.email}</p>
//       <img src={user.picture} alt={user.name} className="w-24 h-24 rounded-full mt-4" />
//     </div>
//   );
// }

// export default Profile;
