# ☄️ Comet Lucky Draw

A space-themed lucky draw application where participants' mobile numbers are assigned to animated planets orbiting in a cosmic arena. Select any planet to reveal the winner!

## 🎯 Why This App Exists

I created this comet lucky draw app to give out comet invites in my AI community for women. This was also a fun way to test out how AI would build it for me - the entire application is AI-generated with some guidance from me. It's been an interesting experiment in AI-assisted development!

## ✨ Features

- **Space-themed UI**: Beautiful animated planets with realistic textures orbiting in a starfield
- **Privacy-focused**: Mobile numbers are masked by default, showing only country code and last 3 digits
- **Interactive Selection**: Click planets to select winners and move them to a "selected dock"
- **Multiple Winners**: Select multiple planets for multiple winners
- **Built-in Validation**: Automatic phone number sanitization and duplicate removal
- **Responsive Design**: Works on desktop and mobile devices

## 🚀 Quick Start

### Prerequisites

Make sure you have Node.js installed (version 16 or higher recommended).

### Installation

1. Clone this repository:
```bash
git clone <your-repo-url>
cd comet-lucky-draw
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 🎮 How to Use

1. **Load Participants**: 
   - The app comes pre-loaded with demo numbers
   - Click "Edit list" to add your own mobile numbers (one per line)
   - Supports various formats: `+91 98201 12345`, `+91-98201-12345`, etc.
   - Click "Load" to generate planets for each number

2. **Select Winners**:
   - Watch the planets orbit around the central star
   - Click any planet to select it as a winner
   - Selected planets move to the "Selected Dock" at the bottom
   - Click any planet in the dock to focus and reveal the winner

3. **Reveal Winners**:
   - Numbers are masked by default for privacy
   - Click "Show full number" to reveal the complete mobile number
   - Use the copy button to copy the winner's number
   - Click "Reset" to clear selections and start over

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🎨 Tech Stack

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Lucide React** - Icons

## 🔒 Privacy Features

- Mobile numbers are automatically masked (e.g., `+91 XXXXX 345`)
- Only country code and last 3 digits are visible by default
- Full numbers are only shown when explicitly requested
- No data is stored or transmitted anywhere

## 🧪 Testing

The app includes built-in lightweight tests for core functionality:
- Phone number sanitization
- Duplicate detection
- Number masking
- Random selection bounds

Click "Run Built-in Tests" to verify everything is working correctly.

## 📱 Supported Phone Formats

The app automatically handles various phone number formats:
- `+91 98201 12345`
- `+91-98201-12345`
- `(+91) 98201-12345`
- `+919820112345`

Minimum 7 digits required. Duplicates are automatically removed.

## 🌟 Customization

The app is built with customization in mind:
- Planet colors and textures are procedurally generated
- Orbit speeds and sizes vary for visual interest
- Easy to modify the space theme or add new features

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements!
