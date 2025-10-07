from django.db import models
from django.contrib.auth import get_user_model
from courses.models import Course, Lesson

User = get_user_model()

class LearningBehavior(models.Model):
    ACTIVITY_TYPES = [
        ('lesson_view', 'Lesson View'),
        ('quiz_attempt', 'Quiz Attempt'),
        ('video_watch', 'Video Watch'),
        ('assignment_submit', 'Assignment Submit'),
        ('forum_post', 'Forum Post'),
        ('search', 'Search'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='learning_behaviors')
    activity_type = models.CharField(max_length=20, choices=ACTIVITY_TYPES)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, null=True, blank=True)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, null=True, blank=True)
    session_duration_minutes = models.PositiveIntegerField(default=0)
    timestamp = models.DateTimeField(auto_now_add=True)
    interaction_data = models.JSONField(default=dict)  # Additional data like scroll position, pause points, etc.
    
    def __str__(self):
        return f"{self.user.username} - {self.activity_type} at {self.timestamp}"

class StudySession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='study_sessions')
    course = models.ForeignKey(Course, on_delete=models.CASCADE, null=True, blank=True)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField(null=True, blank=True)
    duration_minutes = models.PositiveIntegerField(default=0)
    lessons_completed = models.PositiveIntegerField(default=0)
    quizzes_taken = models.PositiveIntegerField(default=0)
    performance_score = models.FloatField(default=0.0)  # Average performance in this session
    
    def __str__(self):
        return f"{self.user.username} - Session on {self.start_time.date()}"

class UserLearningPattern(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='learning_pattern')
    preferred_content_types = models.JSONField(default=list)  # ['video', 'text', 'interactive']
    optimal_session_duration = models.PositiveIntegerField(default=30)  # in minutes
    best_performance_time = models.CharField(max_length=20, default='morning')  # morning, afternoon, evening
    learning_pace = models.CharField(max_length=20, default='moderate')  # slow, moderate, fast
    strength_areas = models.JSONField(default=list)  # Subject areas where user performs well
    improvement_areas = models.JSONField(default=list)  # Areas needing improvement
    last_updated = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.username}'s Learning Pattern"

class PersonalizedRecommendation(models.Model):
    RECOMMENDATION_TYPES = [
        ('course', 'Course Recommendation'),
        ('lesson', 'Next Lesson'),
        ('review', 'Review Content'),
        ('skill_gap', 'Skill Gap'),
        ('study_schedule', 'Study Schedule'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='recommendations')
    recommendation_type = models.CharField(max_length=20, choices=RECOMMENDATION_TYPES)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, null=True, blank=True)
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE, null=True, blank=True)
    title = models.CharField(max_length=200)
    description = models.TextField()
    confidence_score = models.FloatField(default=0.0)  # ML model confidence (0-1)
    reasoning = models.TextField(blank=True)  # Why this was recommended
    is_active = models.BooleanField(default=True)
    is_clicked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        ordering = ['-confidence_score', '-created_at']
    
    def __str__(self):
        return f"Recommendation for {self.user.username}: {self.title}"

class SkillAssessment(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='skill_assessments')
    skill_name = models.CharField(max_length=100)
    current_level = models.FloatField(default=0.0)  # 0-100 scale
    target_level = models.FloatField(default=0.0)
    assessment_date = models.DateTimeField(auto_now_add=True)
    courses_contributing = models.ManyToManyField(Course, blank=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.skill_name}: {self.current_level}%"

class MLModelMetrics(models.Model):
    model_name = models.CharField(max_length=100)
    version = models.CharField(max_length=50)
    accuracy = models.FloatField()
    precision = models.FloatField()
    recall = models.FloatField()
    f1_score = models.FloatField()
    training_data_size = models.PositiveIntegerField()
    last_trained = models.DateTimeField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    
    def __str__(self):
        return f"{self.model_name} v{self.version} (Accuracy: {self.accuracy})"
