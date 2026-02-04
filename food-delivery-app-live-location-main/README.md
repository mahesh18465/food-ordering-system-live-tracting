# Food Delivery App with Live Location Tracking

A comprehensive food delivery application with real-time location tracking for delivery personnel. This full-stack application connects customers, restaurants, and delivery personnel in a seamless food ordering experience.

## Features

- **Real-time Location Tracking**: Track delivery personnel in real-time using geolocation
- **Multi-role System**: User, Restaurant Owner, and Delivery Boy roles
- **Order Management**: Complete order lifecycle from placement to delivery
- **Geolocation-based Services**: Automatically detect user location and show nearby shops
- **OTP-based Delivery Verification**: Secure delivery confirmation with OTP system
- **Dual Notification System**: OTPs and notifications delivered via both email and SMS
- **Live Order Tracking**: Track orders from preparation to delivery
- **Responsive Design**: Works on mobile and desktop devices

## Tech Stack

### Frontend
- React.js with Vite
- Redux Toolkit for state management
- Leaflet/React-Leaflet for maps
- Socket.io-client for real-time communication

### Backend
- Node.js with Express.js
- MongoDB with Mongoose ODM
- Socket.io for real-time updates
- JWT for authentication
- Nodemailer for email services
- Razorpay for payment processing
- Cloudinary for image upload

### Additional Services
- Geoapify for geocoding services
- Firebase for authentication
- Razorpay for payment gateway
- Twilio/MSG91 for SMS services

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- Git

### Backend Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/Jagadeeshreddy14/food-delivery-app-live-location.git
   cd food-delivery-app-live-location
   ```

2. Navigate to the backend directory:
   ```bash
   cd backend
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create a `.env` file in the backend directory and add the following environment variables:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   RAZORPAY_KEY_ID=your_razorpay_key_id
   RAZORPAY_KEY_SECRET=your_razorpay_key_secret
   EMAIL=your_email@gmail.com
   PASS=your_app_password
   GEOAPIKEY=your_geoapify_api_key
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

5. Start the backend server:
   ```bash
   npm start
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the frontend directory and add the following environment variables:
   ```env
   VITE_GEOAPIKEY=your_geoapify_api_key
   VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
   VITE_FIREBASE_APIKEY=your_firebase_api_key
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## Application Roles

### User
- Browse nearby restaurants
- View menu items
- Place orders
- Track order status in real-time
- Pay via COD or online
- Rate food items

### Restaurant Owner
- Create and manage restaurant profile
- Add/edit food items
- Manage orders
- Update order status
- View order history

### Delivery Boy
- Accept delivery assignments
- Real-time location tracking
- OTP-based delivery confirmation
- View delivery history and earnings

## API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `GET /api/auth/signout` - User logout

### User
- `GET /api/user/current` - Get current user
- `POST /api/user/update-location` - Update user location

### Shop
- `POST /api/shop/create-edit-shop` - Create/edit shop
- `GET /api/shop/my-shop` - Get user's shop
- `GET /api/shop/by-city/:city` - Get shops by city

### Item
- `POST /api/item/add-item` - Add item to shop
- `PUT /api/item/edit-item/:itemId` - Edit item
- `DELETE /api/item/delete-item/:itemId` - Delete item
- `GET /api/item/by-city/:city` - Get items by city

### Order
- `POST /api/order/place-order` - Place order
- `POST /api/order/verify-payment` - Verify payment
- `GET /api/order/my-orders` - Get user orders
- `GET /api/order/get-current-order` - Get current delivery order
- `POST /api/order/send-delivery-otp` - Send delivery OTP
- `POST /api/order/verify-delivery-otp` - Verify delivery OTP

## Key Functionality

### Real-time Location Tracking
The app uses browser geolocation API to track delivery personnel in real-time. The location is continuously updated and broadcasted to customers through WebSocket connections.

### Order Status Management
Orders go through multiple status changes: pending → preparing → out of delivery → delivered, with real-time updates to all stakeholders.

### OTP-based Delivery Verification
For secure delivery confirmation, the system generates a unique OTP that delivery personnel must provide to customers upon delivery completion.

## Environment Variables

### Backend
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret for JWT token generation
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Razorpay credentials
- `EMAIL` & `PASS`: Gmail credentials for sending OTP emails
- `GEOAPIKEY`: Geoapify API key for geocoding services
- Cloudinary credentials for image upload

### Frontend
- `VITE_GEOAPIKEY`: Geoapify API key
- `VITE_RAZORPAY_KEY_ID`: Razorpay key for frontend
- `VITE_FIREBASE_APIKEY`: Firebase API key

## Database Schema

The application uses MongoDB with the following main collections:
- Users (with roles: user, owner, deliveryBoy)
- Shops
- Items
- Orders
- DeliveryAssignments

## Payment Integration

The app supports both Cash on Delivery (COD) and online payments through Razorpay. Online payments are securely processed with proper verification.

## Security Features

- JWT-based authentication
- Input validation and sanitization
- Secure payment processing
- OTP verification for deliveries
- Role-based access control

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions, please file an issue in the GitHub repository.