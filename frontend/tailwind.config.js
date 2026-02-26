export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}

// /** @type {import('tailwindcss').Config} */
// export default {
//   content: [
//     "./index.html",
//     "./src/**/*.{js,ts,jsx,tsx}",
//   ],
//   theme: {
//     extend: {
//       animation: {
//         'bounce-delay-1': 'bounce 1s infinite 0.1s',
//         'bounce-delay-2': 'bounce 1s infinite 0.2s',
//         'fadeInUp': 'fadeInUp 0.3s ease-out'
//       },
//       keyframes: {
//         fadeInUp: {
//           '0%': { opacity: '0', transform: 'translateY(10px)' },
//           '100%': { opacity: '1', transform: 'translateY(0)' }
//         }
//       }
//     },
//   },
//   plugins: [],
// }