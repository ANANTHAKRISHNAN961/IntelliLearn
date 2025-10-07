from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    USER_TYPE_CHOICES = [
        ('student', 'Student'),
        ('instructor', 'Instructor'),
        ('admin', 'Admin'),
    ]
    
    user_type = models.CharField(max_length=20, choices=USER_TYPE_CHOICES, default='student')
    profile_picture = models.ImageField(upload_to='profile_pics/', blank=True, null=True)
    bio = models.TextField(max_length=500, blank=True)
    date_of_birth = models.DateField(blank=True, null=True)
    phone_number = models.CharField(max_length=15, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.username} ({self.user_type})"

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    learning_style = models.CharField(max_length=50, blank=True)  # visual, auditory, kinesthetic, reading
    skill_level = models.CharField(max_length=20, default='beginner')  # beginner, intermediate, advanced
    interests = models.JSONField(default=list)  # List of subject interests
    goals = models.TextField(blank=True)
    preferred_study_time = models.CharField(max_length=20, blank=True)  # morning, afternoon, evening
    
    def __str__(self):
        return f"{self.user.username}'s Profile"
