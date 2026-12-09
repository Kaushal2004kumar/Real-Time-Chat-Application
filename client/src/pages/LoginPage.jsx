
import React, { useContext, useState } from 'react'
import assets from '../assets/assets'
import { AuthContext } from '../../context/AuthContext';

const LoginPage = () => {

    const [currentState, setCurrentState] = useState('Sign up');
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [bio, setBio] = useState('');
    const [isDataSubmitted, setIsDataSubmitted] = useState(false);

    const { login } = useContext(AuthContext);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (currentState === 'Sign up' && !isDataSubmitted) {
            setIsDataSubmitted(true);
            return;
        }
        login(currentState === "Sign up" ? 'signup' : 'login', {
            fullName, email, password, bio
        })

        console.log({
            fullName,
            email,
            password,
            bio
        });
    };

    return (
        <div className='min-h-screen bg-cover bg-center flex items-center
        justify-center gap-8 sm:justify-evenly max-sm:flex-col backdrop-blur-2xl'>

            {/* ---------left------ */}
            <img src={assets.logo_big} alt="" className='w-[min(30vw,250px)]' />

            {/* -------right---- */}
            <form
                onSubmit={handleSubmit}
                className="border-2 bg-white/8 text-white border-gray-500 p-6
                flex flex-col gap-6 rounded-lg shadow-xl"
            >

                <h2 className='font-medium text-2xl flex justify-between items-center'>
                    {currentState}

                    <img
                        src={assets.arrow_icon}
                        alt=""
                        onClick={() => {
                            setCurrentState('Login');
                            setIsDataSubmitted(false);
                        }}
                        className='w-5 cursor-pointer'
                    />
                </h2>

                {currentState === "Sign up" && !isDataSubmitted && (
                    <input
                        onChange={(e) => setFullName(e.target.value)}
                        value={fullName}
                        type="text"
                        className='p-2 border border-gray-500 rounded-md focus:outline-none'
                        placeholder='Full Name'
                        required
                    />
                )}

                {!isDataSubmitted && (
                    <>
                        <input
                            onChange={(e) => setEmail(e.target.value)}
                            value={email}
                            type="email"
                            placeholder='Email address'
                            required
                            className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500'
                        />

                        <input
                            onChange={(e) => setPassword(e.target.value)}
                            value={password}
                            type="password"
                            placeholder='Email password'
                            required
                            className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500'
                        />
                    </>
                )}

                {currentState === 'Sign up' && isDataSubmitted && (
                    <textarea
                        onChange={(e) => setBio(e.target.value)}
                        value={bio}
                        rows={4}
                        className='p-2 border border-gray-500 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500'
                        placeholder='Provide a short bio...'
                        required
                    />
                )}

                <button
                    type="submit"
                    className='py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer'
                >
                    {currentState === 'Sign up'
                        ? isDataSubmitted ? 'Create Account' : 'Next'
                        : 'Login Now'}
                </button>

                {currentState === 'Sign up' && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <input type="checkbox" required />
                        <p>Agree to the terms of use & privacy policy</p>
                    </div>
                )}
                <p className="text-sm text-gray-400 text-center">
                    {currentState === 'Sign up'
                        ? 'Already have an account?'
                        : "Don't have an account?"}

                    <span
                        onClick={() => {
                            setCurrentState(currentState === 'Sign up' ? 'Login' : 'Sign up');
                            setIsDataSubmitted(false);
                        }}
                        className="text-violet-400 ml-1 cursor-pointer"
                    >
                        {currentState === 'Sign up' ? 'Login' : 'Sign up'}
                    </span>
                </p>

            </form>
        </div>
    )
}

export default LoginPage
