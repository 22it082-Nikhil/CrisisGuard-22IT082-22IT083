# 🚨 CrisisGuard - Disaster Management Platform

A comprehensive disaster management and community response platform built with React frontend and Node.js backend, designed to connect communities with resources and volunteers during crisis situations.

## 🌟 Features

### 🔐 Multi-Role Authentication System
- **Admin Users**: Full platform management capabilities
- **Public Users**: Access alerts, report incidents, offer resources
- **Volunteers**: Task management, skill tracking, performance metrics

## 📱 Application Pages & Components

### 🏛️ Admin Dashboard
- **Dashboard Overview**
  - Quick stats and system status
  - Recent activities and alerts
  - Quick access to all management features

- **Disaster Management**
  - Create and manage disaster alerts
  - Update disaster status and information
  - View disaster statistics and impact

- **Shelter Management**
  - Add and update safe shelter locations
  - Manage shelter capacity and resources
  - View shelter status and occupancy

- **Incident Monitoring**
  - Review user-reported incidents
  - Track incident resolution status
  - Assign incidents to volunteers

- **SOS Alerts**
  - Monitor active SOS alerts
  - Coordinate emergency responses
  - Update alert status and resolution

- **Resource Management**
  - Track available resources
  - Manage resource allocation
  - Process resource requests

- **User Management**
  - View and manage user accounts
  - Assign user roles and permissions
  - Monitor user activity

- **Volunteer Coordination**
  - View volunteer profiles
  - Assign tasks to volunteers
  - Track volunteer availability and skills

- **Task Management**
  - Create and assign tasks
  - Track task progress
  - Update task status and completion

- **Bank & Donations**
  - Manage bank account details
  - Process and track donations
  - Generate donation reports

- **Emergency Contacts**
  - Manage emergency contact information
  - Update contact details
  - Categorize contacts by type

### 👥 Public Dashboard
- **Home**
  - Quick access to all public features
  - Important alerts and announcements

- **Disaster Information**
  - View active disaster alerts
  - Access safety guidelines
  - Check disaster preparedness tips

- **Shelter Locator**
  - Find nearby safe shelters
  - View shelter details and capacity
  - Get directions to shelters

- **Incident Reporting**
  - Report new incidents
  - View reported incidents
  - Track incident status

- **SOS Alerts**
  - Send emergency SOS alerts
  - Track alert status
  - Receive assistance

- **Resource Sharing**
  - Offer available resources
  - Request needed resources
  - Browse community resources

- **Donations**
  - Make monetary donations
  - Track donation history
  - View how funds are used

- **My Profile**
  - Update personal information
  - View activity history
  - Manage account settings

### ❤️ Volunteer Dashboard
- **Dashboard**
  - Overview of assigned tasks
  - Quick actions
  - Important updates

- **Assigned Tasks**
  - View task details
  - Update task status
  - Mark tasks as complete

- **Emergency Contacts**
  - Access important contacts
  - Quick dial emergency numbers
  - View contact categories

- **My Profile**
  - Update personal information
  - Manage skills and certifications
  - Set availability status

## 🛠️ Technology Stack

### Frontend
- **React 19.1.0** - Modern UI framework
- **React Bootstrap 2.10.10** - UI component library
- **React Router** - Navigation and routing
- **Axios** - HTTP client for API requests
- **React Toastify** - Notification system
- **Bootstrap Icons** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Nodemailer** - Email notifications
- **Razorpay** - Payment processing
- **Node-cron** - Task scheduling
- **CORS** - Cross-origin resource sharing

## 🌐 External APIs

### 1. Disaster Alerts Integration
- **Purpose**: Aggregates disaster alerts from multiple sources
- **Data Sources**:
  - **NASA EONET (Earth Observatory Natural Event Tracker)**
    - Endpoint: `https://eonet.gsfc.nasa.gov/api/v3/events`
    - Provides natural events like wildfires, storms, and volcanic activity
    
  - **GDACS (Global Disaster Alert and Coordination System)**
    - Endpoint: `https://www.gdacs.org/gdacsapi/api/events/geteventlist/SEARCH`
    - Tracks earthquakes, tsunamis, tropical cyclones, and floods
    
  - **ReliefWeb**
    - Endpoint: `https://api.reliefweb.int/v1/disasters`
    - Provides humanitarian information and disaster reports

- **Endpoints**:
  - `GET /api/disaster-alerts` - Get all active alerts
    - Query Parameters:
      - `category`: Filter by category (e.g., 'earthquake', 'flood')
      - `severity`: Filter by severity level ('high', 'medium', 'low')
      - `page`: Pagination page number
      - `limit`: Items per page (default: 12)
      - `search`: Search term to filter alerts
  
  - `GET /api/disaster-alerts/categories` - Get available alert categories
  - `GET /api/disaster-alerts/:id` - Get details of a specific alert
  - `GET /api/disaster-alerts/type/:type` - Get alerts by type (e.g., 'EQ' for earthquakes)
  - `GET /api/disaster-alerts/stream` - SSE endpoint for real-time updates
  - `GET /api/disaster-alerts/health` - Health check endpoint

- **Data Format**:
  ```json
  {
    "id": "nasa-12345",
    "source": "NASA EONET",
    "title": "Wildfire in California",
    "description": "Large wildfire detected in Northern California",
    "category": "wildfire",
    "severity": "high",
    "publishedAt": "2023-06-15T08:30:00Z",
    "updatedAt": "2023-06-15T10:15:00Z",
    "location": {
      "name": "Northern California, USA",
      "coordinates": [37.7749, -122.4194]
    },
    "url": "https://example.com/alert/123",
    "imageUrl": "https://example.com/images/wildfire.jpg",
    "status": "active"
  }
  ```

- **Environment Variables**:
  - `REACT_APP_API_BASE_URL`: Base URL for the API (default: `http://localhost:5050/api`)
  - `GDACS_API_KEY`: Optional API key for GDACS (if required)

### 2. Razorpay Payment Gateway
- **Purpose**: Process monetary donations
- **Integration**:
  - Client-side integration using Razorpay Checkout
  - Server-side verification of payments
  - Test mode available with sandbox credentials
- **Endpoints Used**:
  - `POST /api/payments/create-order` - Create payment order
  - `POST /api/payments/verify` - Verify payment signature
  - `POST /api/payments/webhook` - Handle payment webhooks
- **Environment Variables**:
  - `RAZORPAY_KEY_ID` - Your Razorpay API Key ID
  - `RAZORPAY_KEY_SECRET` - Your Razorpay API Key Secret

### 3. Custom REST API
- **Base URL**: `process.env.REACT_APP_API_BASE_URL` (default: http://localhost:5050/api)
- **Authentication**: JWT (Bearer token)
- **Key Endpoints**:
  - **Authentication**
    - `POST /auth/register` - Register new user
    - `POST /auth/login` - User login
    - `GET /auth/me` - Get current user profile
  
  - **Disasters**
    - `GET /disasters` - List all disasters
    - `POST /disasters` - Create new disaster
    - `GET /disasters/:id` - Get disaster details
  
  - **Resources**
    - `GET /resources` - List all resources
    - `POST /resources` - Add new resource
    - `PUT /resources/:id` - Update resource
  
  - **SOS Alerts**
    - `POST /sos` - Send SOS alert
    - `GET /sos` - List SOS alerts
    - `PUT /sos/:id/status` - Update alert status

### 4. Server-Sent Events (SSE)
- **Purpose**: Real-time updates for disasters and alerts
- **Endpoints**:
  - `GET /api/events` - Subscribe to real-time events
- **Event Types**:
  - `DISASTER_ALERT` - New disaster alert
  - `SOS_ALERT` - New SOS request
  - `RESOURCE_UPDATE` - Resource availability update

### API Rate Limiting
- Authentication endpoints: 100 requests/15 minutes
- Public endpoints: 1000 requests/hour
- Admin endpoints: 1000 requests/15 minutes
- Payment endpoints: 50 requests/minute

### Webhook Configuration
Razorpay webhooks should be configured to point to:
```
POST https://your-domain.com/api/payments/webhook
```

### Testing APIs
1. **Local Development**:
   - Use the included Postman collection
   - Test credentials are available in the development environment
   - Mock server available for offline development

2. **Production**:
   - Enable CORS for your domain
   - Set up proper rate limiting
   - Monitor API usage and performance

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd CrisisGuard
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the server directory:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/crisisguard
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
```

Start the React development server:
```bash
npm start
```

### 4. Database Setup
Ensure MongoDB is running locally or update the connection string in `.env` for MongoDB Atlas.

## 📱 Application Structure

```
CrisisGuard/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   └── DisasterManagement.js
│   │   ├── AdminDashboard.js
│   │   ├── PublicDashboard.js
│   │   ├── VolunteerDashboard.js
│   │   └── App.js
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API endpoints
│   ├── middleware/        # Authentication & validation
│   └── server.js
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/refresh` - Refresh JWT token

### Disasters
- `GET /api/disasters` - Get all disasters
- `GET /api/disasters/:id` - Get single disaster
- `POST /api/disasters` - Create disaster (Admin only)
- `PUT /api/disasters/:id` - Update disaster (Admin only)
- `DELETE /api/disasters/:id` - Delete disaster (Admin only)
- `GET /api/disasters/nearby` - Get disasters near location

### Users & Volunteers
- `GET /api/users` - Get all users (Admin only)
- `GET /api/volunteers` - Get volunteer profiles
- `GET /api/tasks` - Get volunteer tasks

## 🎨 UI/UX Features

- **Responsive Design**: Works on all device sizes
- **Modern Interface**: Clean, professional design with gradients
- **Interactive Elements**: Hover effects, smooth transitions
- **Color Coding**: Role-based color schemes
- **Accessibility**: Proper contrast and keyboard navigation

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt encryption for user passwords
- **Role-Based Access Control**: Different permissions for different user types
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Cross-origin request security

## 📊 Database Models

### User
- Basic profile information
- Role-based permissions
- Location and contact details
- Emergency contacts

### Volunteer
- Skills and certifications
- Availability schedule
- Performance metrics
- Training records

### Disaster
- Type and severity classification
- Location and impact details
- Timeline and status tracking
- Safety guidelines

### Task
- Assignment details
- Skill requirements
- Progress tracking
- Volunteer coordination

## 🚀 Deployment

### Backend Deployment
1. Set environment variables
2. Build and start the server
3. Configure MongoDB connection
4. Set up reverse proxy (nginx)

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to static hosting (Netlify, Vercel, etc.)
3. Configure API base URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔮 Future Enhancements

- **Real-time Notifications**: WebSocket integration
- **Mobile App**: React Native application
- **AI Integration**: Smart task assignment
- **Advanced Analytics**: Performance insights
- **Multi-language Support**: Internationalization
- **Offline Capability**: Service worker implementation

---

**Built with ❤️ for community safety and disaster response coordination** 