
import React, { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import assets from '../assets/assets'
import { AuthContext } from '../../context/AuthContext'

const ProfilePage = () => {

    const { authUser, updateProfile } = useContext(AuthContext);

    const navigate = useNavigate();

    const [image, setImage] = useState(null);
    const [fullName, setFullName] = useState(authUser?.fullName || "");
    const [bio, setBio] = useState(authUser?.bio || "");
    const [loading, setLoading] = useState(false);

    // Update form when authUser becomes available
    useEffect(() => {
        if (authUser) {
            setFullName(authUser.fullName || "");
            setBio(authUser.bio || "");
        }
    }, [authUser]);

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        const reader = new FileReader();

        reader.readAsDataURL(file);

        reader.onload = () => {
            setImage(reader.result);
        };

        reader.onerror = () => {
            alert("Failed to read image.");
        };
    };

    // Handle profile update
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (loading) return;

        try {
            setLoading(true);
            const updatedData = {
                fullName,
                bio
            };

            if (image) {
                updatedData.profilePic = image;
            }

            const success = await updateProfile(updatedData);

            if (success) {
                navigate('/');
            }

        } catch (error) {
            console.error("Profile update failed:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!authUser) {
        return (
            <div className="w-full h-screen flex items-center justify-center bg-[#0f172a] text-white">
                Loading Profile...
            </div>
        );
    }

    return (
        <div className='border w-full min-h-screen sm:px-[10%] sm:py-[5%] text-white bg-[#0f172a] relative isolate overflow-hidden'>

            {/* Background Effects */}
            <div className="absolute -top-32 -left-32 w-96 h-96 bg-violet-600/20 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none"></div>

            <div className="w-full min-h-full flex items-center justify-center relative z-10">

                <div className="w-full flex flex-col md:flex-row items-center gap-12">

                    {/* Left Side - Profile Form */}
                    <form
                        onSubmit={handleSubmit}
                        className="w-full md:w-1/2 bg-[#172033] border border-white/10 rounded-2xl p-8 shadow-[0_0_40px_rgba(139,92,246,0.15)]"
                    >

                        <h1 className="text-2xl font-semibold text-center mb-8">
                            Edit Profile
                        </h1>

                        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-8">

                            <div className="flex-1 w-full flex flex-col gap-5">

                                <div>
                                    <label className="text-sm text-gray-400 mb-2 block">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        placeholder="Enter your name"
                                        required
                                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="text-sm text-gray-400 mb-2 block">
                                        About Me
                                    </label>

                                    <textarea
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        placeholder="Write something about yourself..."
                                        rows={4}
                                        className="w-full p-3 rounded-lg bg-white/5 border border-white/10 outline-none resize-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 transition-all"
                                    />
                                </div>

                            </div>

                            {/* Profile Image */}
                            <div className="flex flex-col items-center gap-3">

                                <label htmlFor="profileImage" className="cursor-pointer">
                                    <img
                                        src={authUser?.profilePic || assets.logo_icon}
                                        alt="Profile"
                                        className="w-24 h-24 rounded-full object-cover border-2 border-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:scale-105 transition-all"
                                    />

                                    <input
                                        type="file"
                                        id="profileImage"
                                        accept="image/*"
                                        hidden
                                        onChange={handleImageChange}
                                    />
                                </label>

                                <p className="text-sm text-gray-400">
                                    Upload Photo
                                </p>

                            </div>

                        </div>

                        <button
                            type="submit" disabled={loading}
                            className="w-full mt-8 py-3 rounded-lg bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 hover:shadow-[0_0_25px_rgba(139,92,246,0.4)] font-medium transition-all"
                        >
                            {loading ? "Updating..." : "Save Profile"}
                        </button>

                    </form>

                    {/* Right Side - Logo Image */}
                    <div className="w-full md:w-1/2 flex flex-col items-center justify-center gap-6">

                        <div className="relative flex items-center justify-center">

                            <div className="absolute w-72 h-72 bg-violet-600/20 rounded-full blur-[80px]"></div>

                            <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-3xl border border-violet-400/20 bg-white/5 backdrop-blur-xl flex items-center justify-center shadow-[0_0_50px_rgba(139,92,246,0.15)]">

                                <img
                                    src={assets.logo_icon}
                                    alt="ChatFlow Logo"
                                    className="w-40 h-40 md:w-52 md:h-52 object-contain drop-shadow-[0_0_25px_rgba(139,92,246,0.5)] hover:scale-110 transition-transform duration-500"
                                />

                            </div>

                        </div>

                        <h2 className="text-3xl font-semibold text-center">
                            Welcome to <span className="text-violet-400">ChatFlow</span>
                        </h2>

                        <p className="text-gray-400 text-center text-sm max-w-sm leading-6">
                            Make your profile yours. Connect, communicate and stay closer with everyone.
                        </p>

                    </div>

                </div>

            </div>

        </div>
    )
}

export default ProfilePage
