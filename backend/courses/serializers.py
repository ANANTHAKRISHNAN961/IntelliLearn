from rest_framework import serializers
from .models import (
    Category, Course, Module, Lesson, Quiz, Question, 
    Enrollment, LessonProgress, QuizAttempt, CourseReview
)

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'

class CourseListSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source='instructor.get_full_name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    average_rating = serializers.ReadOnlyField()
    total_enrollments = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'instructor_name', 'category_name', 
                 'thumbnail', 'difficulty_level', 'estimated_duration', 'price', 
                 'average_rating', 'total_enrollments', 'created_at']
    
    def get_total_enrollments(self, obj):
        return obj.enrollments.count()

class CourseDetailSerializer(serializers.ModelSerializer):
    instructor_name = serializers.CharField(source='instructor.get_full_name', read_only=True)
    category = CategorySerializer(read_only=True)
    modules = serializers.SerializerMethodField()
    average_rating = serializers.ReadOnlyField()
    total_enrollments = serializers.SerializerMethodField()
    user_enrolled = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = '__all__'
    
    def get_modules(self, obj):
        modules = obj.modules.filter(is_published=True)
        return ModuleSerializer(modules, many=True).data
    
    def get_total_enrollments(self, obj):
        return obj.enrollments.count()
    
    def get_user_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False

class ModuleSerializer(serializers.ModelSerializer):
    lessons = serializers.SerializerMethodField()
    
    class Meta:
        model = Module
        fields = '__all__'
    
    def get_lessons(self, obj):
        return LessonSerializer(obj.lessons.all(), many=True).data

class LessonSerializer(serializers.ModelSerializer):
    has_quiz = serializers.SerializerMethodField()
    user_progress = serializers.SerializerMethodField()
    
    class Meta:
        model = Lesson
        fields = '__all__'
    
    def get_has_quiz(self, obj):
        return hasattr(obj, 'quiz')
    
    def get_user_progress(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                enrollment = Enrollment.objects.get(
                    student=request.user, 
                    course=obj.module.course
                )
                progress = LessonProgress.objects.get(
                    enrollment=enrollment, 
                    lesson=obj
                )
                return {
                    'is_completed': progress.is_completed,
                    'time_spent': progress.time_spent_minutes
                }
            except (Enrollment.DoesNotExist, LessonProgress.DoesNotExist):
                pass
        return None

class QuizSerializer(serializers.ModelSerializer):
    questions = serializers.SerializerMethodField()
    user_attempts = serializers.SerializerMethodField()
    
    class Meta:
        model = Quiz
        fields = '__all__'
    
    def get_questions(self, obj):
        return QuestionSerializer(obj.questions.all(), many=True).data
    
    def get_user_attempts(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            attempts = obj.attempts.filter(student=request.user)
            return QuizAttemptSerializer(attempts, many=True).data
        return []

class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = '__all__'

class EnrollmentSerializer(serializers.ModelSerializer):
    course = CourseListSerializer(read_only=True)
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = '__all__'

class LessonProgressSerializer(serializers.ModelSerializer):
    lesson = LessonSerializer(read_only=True)
    
    class Meta:
        model = LessonProgress
        fields = '__all__'

class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.CharField(source='quiz.title', read_only=True)
    
    class Meta:
        model = QuizAttempt
        fields = '__all__'

class CourseReviewSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.get_full_name', read_only=True)
    
    class Meta:
        model = CourseReview
        fields = '__all__'
        read_only_fields = ('student',)

class QuizSubmissionSerializer(serializers.Serializer):
    answers = serializers.DictField()
    
    def validate_answers(self, value):
        # Add validation logic for quiz answers
        return value