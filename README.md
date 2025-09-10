# Vernam Cipher Workshop - Pro

A modern, interactive web application for learning and experimenting with the Vernam Cipher (One-Time Pad) encryption algorithm. Built with Flask and featuring a sleek, animated UI with dark/light theme support.

## Features

### 🔐 Encryption & Decryption
- **Multiple Key Modes**: Manual entry, random generation, or repeating patterns
- **Real-time Validation**: Instant feedback on key length requirements
- **Multiple Output Formats**: Hex and Base64 encoded results
- **Performance Metrics**: Encryption/decryption timing

### 👁️ Interactive Visualization
- **Step-by-Step Walkthrough**: See each character's XOR operation
- **Animated Transitions**: Smooth animations for better understanding
- **Binary Representation**: View ASCII values and binary operations
- **All-at-Once View**: Complete encryption process overview

### 📊 Statistical Analysis
- **Randomness Scoring**: Measure cipher quality
- **Byte Distribution**: Visual charts of character frequency
- **Performance Metrics**: Detailed timing and length statistics

### 🎨 Modern UI/UX
- **Dark/Light Themes**: Toggle between themes
- **Responsive Design**: Works on desktop and mobile
- **Smooth Animations**: Engaging transitions and effects
- **Toast Notifications**: User-friendly feedback system
- **Copy to Clipboard**: Easy result sharing

## Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd vernam-cipher-workshop
   ```

2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**:
   ```bash
   python app.py
   ```

4. **Open your browser** and navigate to `http://localhost:5000`

## Usage

### Encryption
1. Navigate to the **Encrypt** tab
2. Enter your plaintext message
3. Choose a key mode:
   - **Manual**: Enter your own key
   - **Random**: Generate a cryptographically secure key
   - **Repeating**: Use a shorter key that repeats
4. Click **Encrypt** to see the results

### Decryption
1. Navigate to the **Decrypt** tab
2. Enter the hex-encoded ciphertext
3. Enter the decryption key
4. Click **Decrypt** to recover the original message

### Visualization
1. After encrypting text, go to the **Visualize** tab
2. Click **Start Visualization** to build the step-by-step process
3. Use **Previous/Next** to walk through each character
4. Click **Show All** to see the complete process

### Statistics
1. Navigate to the **Statistics** tab after encryption
2. View detailed metrics about your encryption
3. Analyze the randomness and distribution of the cipher

## Technical Details

### Backend (Flask)
- **RESTful API**: Clean separation of frontend and backend
- **Session Management**: Secure session handling for visualization data
- **Error Handling**: Comprehensive error responses
- **Performance Monitoring**: Built-in timing measurements

### Frontend (Vanilla JS)
- **Modern ES6+**: Clean, maintainable JavaScript
- **CSS Grid/Flexbox**: Responsive layout system
- **CSS Custom Properties**: Theme system implementation
- **Fetch API**: Modern HTTP client for API calls

### Security Features
- **Secure Key Generation**: Uses cryptographically secure random generation
- **Input Validation**: Both client and server-side validation
- **XSS Protection**: Proper input sanitization
- **CSRF Protection**: Flask session security

## File Structure

```
vernam-cipher-workshop/
├── app.py                 # Flask application
├── requirements.txt       # Python dependencies
├── README.md             # This file
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── css/
    │   └── style.css     # Styles and animations
    └── js/
        └── app.js        # Frontend JavaScript
```

## Browser Support

- **Modern Browsers**: Chrome 60+, Firefox 55+, Safari 12+, Edge 79+
- **Features Used**: CSS Grid, Flexbox, Fetch API, CSS Custom Properties
- **Fallbacks**: Clipboard API with fallback for older browsers

## Educational Value

This application is designed to help students and cryptography enthusiasts understand:

- **One-Time Pad Theory**: Perfect secrecy when used correctly
- **XOR Operations**: Bitwise operations in cryptography
- **Key Management**: Importance of key length and randomness
- **Practical Implementation**: Real-world coding of cryptographic algorithms

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Built with Flask web framework
- Icons by Font Awesome
- Fonts by Google Fonts (Inter)
- Inspired by classical cryptography education tools