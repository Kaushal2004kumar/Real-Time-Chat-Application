
import React, { useContext, useEffect, useState } from 'react'
import assets, { imagesDummyData } from '../assets/assets'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext';

const RightSidebar = () => {
    const { selectedUser, messages } = useContext(ChatContext);
    const { logout, onlineUsers } = useContext(AuthContext);
    const [msgImages, setMsgImages] = useState([]);

    console.log(selectedUser)
    // Get all the Images from the messages and set them to state;
    useEffect(() => {
        setMsgImages(
            messages.filter(msg => msg.image).map(msg => msg.image)
        )
    }, [])

    return selectedUser && (
        <div className={`bg-[#8185B2]/10 text-white w-full h-full min-h-0 relative flex flex-col overflow-hidden
        ${selectedUser ? "max-md:hidden" : ""}`}>

            {/* Profile Section */}
            <div className="pt-8 flex flex-col items-center gap-3 text-xs font-light mx-auto shrink-0">

                <img
                    src={selectedUser?.profilePic || assets.avatar_icon}
                    alt=""
                    className='w-20 aspect-square rounded-full'
                />

                <h1 className='px-10 text-xl font-medium mx-auto flex items-center gap-2'>
                    {onlineUsers.includes(selectedUser._id) && <p className='w-2 h-2 rounded-full bg-green-500'></p>}
                    {selectedUser.fullName}
                </h1>

                <p className='px-10 mx-auto text-center'>
                    {selectedUser.bio}
                </p>

            </div>

            <hr className='border-[#ffffff50] my-4 shrink-0' />

            {/* Media Section */}
            <div className="px-5 text-xs flex-1 min-h-0 flex flex-col">

                <p className="shrink-0">Media</p>

                <div className="mt-2 flex-1 min-h-0 overflow-y-auto grid grid-cols-2 gap-4 content-start opacity-80 pb-3">

                    {msgImages.map((url, index) => (
                        <div
                            key={index}
                            onClick={() => window.open(url)}
                            className="cursor-pointer rounded"
                        >
                            <img
                                src={url}
                                alt=""
                                className='w-full h-full rounded-md object-cover'
                            />
                        </div>
                    ))}

                </div>
            </div>

            {/* Logout Button */}
            <div className="shrink-0 px-5 py-4 border-t border-white/10">
                <button onClick={() => logout()} className='w-full bg-gradient-to-r from-purple-400 to-violet-600 text-white border-none text-sm font-light py-2.5 rounded-full cursor-pointer'>
                    Logout
                </button>
            </div>

        </div>
    )
}

export default RightSidebar
