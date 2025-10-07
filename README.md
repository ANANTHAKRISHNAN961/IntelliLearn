# 🎓 IntelliLearn - AI-Powered Learning Management System

An intelligent Learning Management System that personalizes education using AI/ML algorithms. Built with React frontend and Django backend, IntelliLearn adapts to each student's learning style and provides personalized content recommendations.

## 🌟 Features

### 🤖 AI-Powered Personalization
- **Smart Recommendations**: ML algorithms suggest courses based on learning behavior
- **Adaptive Learning Paths**: Content adjusts to student performance and preferences
- **Performance Analytics**: Track learning patterns and identify improvement areas
- **Behavioral Analysis**: Monitor study habits and optimal learning times

### 📚 Comprehensive LMS Features
- **Course Management**: Create, organize, and deliver structured learning content
- **Progress Tracking**: Real-time monitoring of student advancement
- **Interactive Assessments**: Quizzes and tests with instant feedback
- **Multi-Role Support**: Students, Instructors, and Administrators
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### 🔐 Secure Authentication
- **JWT-based Authentication**: Secure token-based user sessions
- **Role-based Access Control**: Different permissions for different user types
- **User Profile Management**: Comprehensive user account handling

## 🛠️ Technology Stack

### Backend
- **Django 5.2.5** - Python web framework
- **Django REST Framework** - API development
- **JWT Authentication** - Secure user authentication
- **SQLite/PostgreSQL** - Database management
- **Scikit-learn** - Machine learning recommendations
- **Pandas & NumPy** - Data processing and analysis

### Frontend
- **React 18.3.1** - Modern JavaScript UI library
- **React Router** - Client-side routing
- **Bootstrap** - Responsive UI components
- **Axios** - HTTP client for API requests
- **Context API** - State management

## 📋 Prerequisites

Make sure you have the following installed:
- **Python 3.8+** (Download from [python.org](https://python.org))
- **Node.js 16+** and **npm** (Download from [nodejs.org](https://nodejs.org))
- **Git** (Download from [git-scm.com](https://git-scm.com))

## 🚀 Installation & Setup

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/ANANTHAKRISHNAN961/IntelliLearn.git
cd IntelliLearn
git checkout EnterpriseApplicationDevelopment
```

### 2️⃣ Backend Setup (Django)

#### Navigate to Backend Directory
```bash
cd backend
```

#### Create Virtual Environment
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

#### Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### Database Setup
```bash
# Run migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (admin account)
python manage.py createsuperuser
# Follow prompts to create admin credentials

# Load sample data (optional but recommended)
python manage.py create_sample_data
```

#### Start Django Server
```bash
python manage.py runserver
```
✅ Backend will be running at: `http://127.0.0.1:8000/`

### 3️⃣ Frontend Setup (React)

#### Open New Terminal and Navigate to Frontend
```bash
cd frontend
```

#### Install Node Dependencies
```bash
npm install
```

#### Start React Development Server
```bash
npm start
```
✅ Frontend will be running at: `http://localhost:3000/` or `http://localhost:3001/`

## 🔍 Verification

### Test Backend API
Open browser and visit:
- `http://127.0.0.1:8000/api/` - API endpoints
- `http://127.0.0.1:8000/admin/` - Admin panel (use superuser credentials)

### Test Frontend
Open browser and visit:
- `http://localhost:3000/` - Main application

## 👥 Demo Accounts

After running `create_sample_data`, use these accounts:

**Student Account:**
- Username: `student1`
- Password: `student123`

**Instructor Account:**
- Username: `instructor1` 
- Password: `instructor123`

**Admin Account:**
- Use the superuser credentials you created during setup

## 📁 Project Structure

```
IntelliLearn/
├── backend/                    # Django Backend
│   ├── myproject/             # Main Django project settings
│   │   ├── settings.py        # Django configuration
│   │   ├── urls.py           # URL routing
│   │   └── wsgi.py           # WSGI configuration
│   ├── users/                 # User management app
│   │   ├── models.py         # User models
│   │   ├── serializers.py    # API serializers
│   │   └── views.py          # API views
│   ├── courses/               # Course management app
│   │   ├── models.py         # Course, Module, Lesson models
│   │   ├── serializers.py    # Course API serializers
│   │   └── views.py          # Course API views
│   ├── ml_recommendations/    # ML recommendation engine
│   │   ├── models.py         # ML-related models
│   │   ├── recommendation_engine.py  # AI algorithms
│   │   └── views.py          # ML API endpoints
│   ├── manage.py              # Django management script
│   └── requirements.txt       # Python dependencies
├── frontend/                  # React Frontend
│   ├── src/                   # React source code
│   │   ├── Components/        # Reusable UI components
│   │   ├── Pages/            # Application pages
│   │   ├── Services/         # API service functions
│   │   ├── Context/          # React context providers
│   │   └── App.js            # Main React component
│   ├── public/               # Static files
│   ├── package.json          # Node.js dependencies
│   └── package-lock.json     # Dependency lock file
└── README.md                 # This file
```

## 🎯 Key Features to Test

1. **User Registration/Login**
   - Create new account or use demo credentials
   - Navigate through different user roles

2. **Course Browsing**
   - Browse available courses by category
   - Search for specific courses
   - Filter by difficulty level

3. **Course Enrollment & Learning**
   - Enroll in courses of interest
   - Progress through lessons and modules
   - Take quizzes and assessments

4. **AI Recommendations**
   - Check personalized course suggestions on dashboard
   - See how recommendations change based on activity

5. **Learning Analytics**
   - View progress tracking charts
   - Monitor performance metrics
   - Analyze learning patterns

## 🔧 Development Commands

### Backend Commands
```bash
# Start development server
python manage.py runserver

# Create new migrations
python manage.py makemigrations

# Apply database migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser

# Load sample data
python manage.py create_sample_data

# Django shell (for debugging)
python manage.py shell
```

### Frontend Commands
```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Install new dependencies
npm install <package-name>
```

## 🐛 Troubleshooting

### Common Issues & Solutions

#### CORS Errors
If you encounter CORS policy errors:
- Ensure both Django and React servers are running
- Verify frontend URL matches CORS settings in `backend/myproject/settings.py`
- Check that `django-cors-headers` is properly installed

#### Port Conflicts
If default ports are in use:
- Django: `python manage.py runserver 8001`
- React: `npm start` (automatically chooses next available port)

#### Database Issues
If you encounter database errors:
```bash
cd backend
python manage.py flush          # Clear database
python manage.py migrate        # Reapply migrations
python manage.py create_sample_data  # Reload sample data
```

#### Module Not Found Errors
Ensure you're in the correct directory and environment:
```bash
# Backend
cd backend
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend
cd frontend
npm install
```

#### Virtual Environment Issues
If virtual environment isn't working:
```bash
# Recreate virtual environment
cd backend
rm -rf venv  # Windows: rmdir /s venv
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## 🔗 Important URLs

- **Frontend Application**: `http://localhost:3000/` (or next available port)
- **Backend API Root**: `http://127.0.0.1:8000/api/`
- **Django Admin Panel**: `http://127.0.0.1:8000/admin/`
- **Course API**: `http://127.0.0.1:8000/api/courses/`
- **Authentication API**: `http://127.0.0.1:8000/api/auth/`
- **ML Recommendations**: `http://127.0.0.1:8000/api/ml/recommendations/`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues while setting up or running the application:

1. **Check Prerequisites**: Ensure all required software is installed
2. **Verify Commands**: Make sure you're running commands in the correct directories
3. **Check Logs**: Look at terminal output for specific error messages
4. **Database Reset**: Try clearing and recreating the database if needed
5. **Clean Install**: Delete `node_modules` and `venv`, then reinstall dependencies

## 🎓 Educational Goals

IntelliLearn demonstrates:
- **Full-Stack Development**: Integration between React frontend and Django backend
- **AI/ML Implementation**: Real-world application of machine learning in education
- **Modern Web Technologies**: Current best practices in web development
- **User Experience Design**: Intuitive and responsive user interfaces
- **API Design**: RESTful API development and consumption
- **Authentication & Security**: Secure user management and data protection

---

**🚀 Happy Learning with IntelliLearn! 🎓✨**

Built with ❤️ using React, Django, and AI/ML technologies.
