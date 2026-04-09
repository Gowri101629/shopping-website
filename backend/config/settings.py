import getpass  # used to get current system username
import os       # used to access environment variables
from pathlib import Path  # helps in handling file paths easily

# Base directory of your project
BASE_DIR = Path(__file__).resolve().parent.parent

# One level above BASE_DIR (main project folder)
PROJECT_DIR = BASE_DIR.parent

# Path to frontend build files (like React dist folder)
FRONTEND_DIST_DIR = PROJECT_DIR / "frontend" / "dist"

# Secret key for security (used for encryption, sessions, etc.)
# ⚠️ In real projects, don’t hardcode this
SECRET_KEY = "django-insecure-%-!)zy0#..."

# Debug mode (True = development, False = production)
DEBUG = True

# Allowed IPs/domains that can access your app
ALLOWED_HOSTS = ["127.0.0.1", "localhost"]

# Apps used in this project
INSTALLED_APPS = [
    "django.contrib.admin",         # Admin panel
    "django.contrib.auth",          # User authentication
    "django.contrib.contenttypes",  # Content type system
    "django.contrib.sessions",      # Session handling
    "django.contrib.messages",      # Flash messages
    "django.contrib.staticfiles",   # Static files (CSS, JS, images)
    "store",                        # Your custom app
]

# Middleware = functions that run before/after each request
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",        # Security features
    "django.contrib.sessions.middleware.SessionMiddleware", # Handles sessions
    "django.middleware.common.CommonMiddleware",            # Common utilities
    "django.middleware.csrf.CsrfViewMiddleware",            # Protects from CSRF attacks
    "django.contrib.auth.middleware.AuthenticationMiddleware", # Handles login users
    "django.contrib.messages.middleware.MessageMiddleware", # Handles messages
    "django.middleware.clickjacking.XFrameOptionsMiddleware", # Protects from clickjacking
]

# Main URL configuration file
ROOT_URLCONF = "config.urls"

# Template settings (HTML files)
TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        
        # Where Django looks for HTML files
        "DIRS": [BASE_DIR / "templates", FRONTEND_DIST_DIR],
        
        "APP_DIRS": True,  # Also look inside app folders
        
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",  # request data
                "django.contrib.auth.context_processors.auth", # user auth info
                "django.contrib.messages.context_processors.messages", # messages
            ],
        },
    },
]

# WSGI application (used when deploying project)
WSGI_APPLICATION = "config.wsgi.application"

# Database configuration (PostgreSQL)
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",  # Using PostgreSQL

        # Database name (from env or default = marketnest)
        "NAME": os.environ.get("POSTGRES_DB", "marketnest"),

        # Database user (system username if not provided)
        "USER": os.environ.get("POSTGRES_USER", getpass.getuser()),

        # Password (empty if not set)
        "PASSWORD": os.environ.get("POSTGRES_PASSWORD", ""),

        # Host (where DB is running)
        "HOST": os.environ.get("POSTGRES_HOST", "127.0.0.1"),

        # Port (default PostgreSQL port)
        "PORT": os.environ.get("POSTGRES_PORT", "5432"),
    }
}

# Password validation rules
AUTH_PASSWORD_VALIDATORS = [
    {
        "NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator",
        # Prevents passwords similar to username
    },
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        # Minimum password length
    },
    {
        "NAME": "django.contrib.auth.password_validation.CommonPasswordValidator",
        # Prevents common passwords like "123456"
    },
    {
        "NAME": "django.contrib.auth.password_validation.NumericPasswordValidator",
        # Prevents fully numeric passwords
    },
]

# Language of the app
LANGUAGE_CODE = "en-us"

# Time zone (India)
TIME_ZONE = "Asia/Kolkata"

# Enable internationalization
USE_I18N = True

# Enable timezone-aware datetime
USE_TZ = True

# URL for static files
STATIC_URL = "static/"

# Where Django looks for static files
STATICFILES_DIRS = [
    BASE_DIR / "static",        # your static folder
    FRONTEND_DIST_DIR           # frontend build files
]

# Default type of primary key in database
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"