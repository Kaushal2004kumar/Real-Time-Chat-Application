
import React, {
    useContext,
    useState,
    useRef,
    useEffect
} from 'react';

import assets from '../assets/assets';
import { formatMessage } from '../lib/utils';
import { ChatContext } from '../../context/ChatContext';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ChatContainer = () => {

    const {
        messages,
        selectedUser,
        setSelectedUser,
        sendMessage
    } = useContext(ChatContext);

    const { authUser, onlineUsers } = useContext(AuthContext);

    const scrollEnd = useRef(null);
    const imageInputRef = useRef(null);

    const [input, setInput] = useState('');
    const [sending, setSending] = useState(false);

    // Check whether selected user is online
    const isSelectedUserOnline = onlineUsers.some(
        (userId) => String(userId) === String(selectedUser?._id)
    );

    // Check whether message belongs to logged-in user
    const isMyMessage = (message) =>
        String(message.senderId) === String(authUser?._id);

    // Handle sending a text message
    const handleSendMessage = async (e) => {
        e?.preventDefault();

        const trimmedMessage = input.trim();

        if (!trimmedMessage || sending) return;

        setSending(true);

        try {
            const success = await sendMessage({
                text: trimmedMessage
            });

            if (success) {
                setInput('');
            }

        } finally {
            setSending(false);
        }
    };

    // Handle sending an image
    const handleSendImage = async (e) => {

        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith('image/')) {
            toast.error('Select a valid image file');
            e.target.value = '';
            return;
        }

        // Optional client-side size validation: 5 MB
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Image size should be less than 5 MB');
            e.target.value = '';
            return;
        }

        const reader = new FileReader();

        reader.onload = async () => {
            setSending(true);

            try {
                const success = await sendMessage({
                    image: reader.result
                });

                if (!success) {
                    toast.error('Image sending failed');
                }

            } catch (error) {
                console.error('Image Send Error:', error);
                toast.error('Failed to send image');

            } finally {
                setSending(false);
                e.target.value = '';
            }
        };

        reader.onerror = () => {
            toast.error('Failed to read image');
            e.target.value = '';
        };

        reader.readAsDataURL(file);
    };

    // Automatically scroll to the latest message
    useEffect(() => {
        scrollEnd.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'end'
        });
    }, [messages]);

    return selectedUser ? (

        <div className='h-full overflow-hidden relative backdrop-blur-lg flex flex-col'>

            {/* Chat Header */}
            <div className="flex items-center gap-3 py-4 px-4 border-b border-stone-500/50 bg-[#172033]/60 backdrop-blur-xl shadow-sm">

                <div className="relative">

                    <img
                        src={selectedUser.profilePic || assets.avatar_icon}
                        alt=""
                        className='w-10 h-10 rounded-full object-cover border border-violet-400/40'
                    />

                    <span
                        className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#172033] ${
                            isSelectedUserOnline
                                ? 'bg-green-500'
                                : 'bg-gray-500'
                        }`}
                    ></span>

                </div>

                <div className='flex-1'>

                    <p className='text-base md:text-lg text-white font-medium flex items-center gap-2'>
                        {selectedUser.fullName || 'Martin Johnson'}
                    </p>

                    <p className={`text-xs mt-0.5 ${
                        isSelectedUserOnline
                            ? 'text-green-400'
                            : 'text-gray-400'
                    }`}>
                        {isSelectedUserOnline ? 'Online' : 'Offline'}
                    </p>

                </div>

                <img
                    onClick={() => setSelectedUser(null)}
                    src={assets.arrow_icon}
                    alt=""
                    className='md:hidden max-w-7 cursor-pointer hover:scale-110 transition-transform'
                />

                <img
                    src={assets.help_icon}
                    alt=""
                    className='max-md:hidden max-w-5 cursor-pointer opacity-70 hover:opacity-100 transition-opacity'
                />

            </div>

            {/* Chat Messages Area */}
            <div className="flex flex-col flex-1 min-h-0 overflow-y-auto p-4 md:p-5 gap-2 scrollbar-thin scrollbar-thumb-violet-500/30 scrollbar-track-transparent">

                {messages.map((msg, index) => (

                    <div
                        key={msg._id || index}
                        className={`flex items-end gap-2 md:gap-3 group ${
                            isMyMessage(msg)
                                ? 'justify-end'
                                : 'justify-start'
                        }`}
                    >

                        {/* Message Content */}
                        {msg.image ? (

                            <img
                                src={msg.image}
                                alt="Shared image"
                                className='max-w-[190px] md:max-w-[250px] border border-white/10 rounded-2xl overflow-hidden mb-5 shadow-lg hover:scale-[1.02] transition-transform duration-300'
                            />

                        ) : (

                            <p className={`px-4 py-3 max-w-[220px] md:max-w-[320px] text-sm font-light rounded-2xl break-words shadow-md leading-relaxed ${
                                isMyMessage(msg)
                                    ? 'bg-gradient-to-br from-violet-600/80 to-purple-600/70 text-white rounded-br-sm'
                                    : 'bg-[#263247] text-gray-100 rounded-bl-sm border border-white/5'
                            }`}>
                                {msg.text}
                            </p>

                        )}

                        {/* Sender Profile and Time */}
                        <div className="text-center text-xs flex flex-col items-center gap-1 mb-1">

                            <img
                                src={
                                    isMyMessage(msg)
                                        ? (authUser?.profilePic || assets.avatar_icon)
                                        : (selectedUser?.profilePic || assets.profile_martin)
                                }
                                alt=""
                                className='w-7 h-7 rounded-full object-cover border border-white/10'
                            />

                            <p className='text-gray-500 text-[10px] whitespace-nowrap'>
                                {formatMessage(msg.createdAt)}
                            </p>

                        </div>

                    </div>

                ))}

                <div ref={scrollEnd}></div>

            </div>

            {/* Bottom Input Area */}
            <div className="flex items-center gap-3 p-3 md:p-4 bg-[#172033]/95 backdrop-blur-xl border-t border-white/10 shadow-[0_-5px_20px_rgba(0,0,0,0.15)]">

                <div className='flex-1 flex items-center bg-gray-100/10 border border-white/10 px-3 rounded-full focus-within:border-violet-500/60 focus-within:bg-gray-100/15 transition-all duration-300'>

                    <input
                        onChange={(e) => setInput(e.target.value)}
                        type='text'
                        value={input}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                handleSendMessage(e);
                            }
                        }}
                        placeholder='Send a message...'
                        disabled={sending}
                        className='flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400 bg-transparent'
                    />

                    <input
                        ref={imageInputRef}
                        onChange={handleSendImage}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        hidden
                    />

                    <label htmlFor="image">
                        <img
                            src={assets.gallery_icon}
                            alt="Send image"
                            className='w-5 mr-2 cursor-pointer opacity-70 hover:opacity-100 hover:scale-110 transition-all'
                        />
                    </label>

                </div>

                <button
                    type="button"
                    onClick={handleSendMessage}
                    disabled={sending || !input.trim()}
                    className="disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <img
                        src={assets.send_button}
                        alt="Send message"
                        className='w-9 cursor-pointer hover:scale-110 active:scale-95 transition-transform duration-200'
                    />
                </button>

            </div>

        </div>

    ) : (

        <div className="flex flex-col items-center justify-center gap-4 text-gray-500 bg-white/10 max-md:hidden h-full relative overflow-hidden">

            <div className="absolute w-64 h-64 bg-violet-600/10 rounded-full blur-[100px]"></div>

            <div className="relative w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center shadow-lg">

                <img
                    src={assets.logo_icon}
                    alt=""
                    className='max-w-12 opacity-90'
                />

            </div>

            <p className='text-lg font-medium text-white relative'>
                Chat anytime, anywhere
            </p>

            <p className='text-sm text-gray-400 relative text-center px-4'>
                Select a conversation and start connecting with people.
            </p>

        </div>

    );
};

export default ChatContainer;
